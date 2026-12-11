import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { DatabaseService } from "../database/database.service";
import type { Principal } from "../identity/session";
import {
  audit,
  pageSchema,
  paginated,
  parse,
  reasonSchema,
} from "./admin-common";

@Injectable()
export class AdminMediaService {
  constructor(private readonly db: DatabaseService) {}
  async list(query: unknown) {
    const value = parse(pageSchema, query);
    const { rows } = await this.db.query(
      `SELECT id,filename,width,height,source,license,octet_length(bytes) AS size,created_at AS "createdAt",count(*)OVER() AS total FROM mam_han.admin_media WHERE filename ILIKE $1 ORDER BY created_at DESC,id LIMIT $2 OFFSET $3`,
      [`%${value.q}%`, value.pageSize, (value.page - 1) * value.pageSize],
    );
    return paginated(rows, value.page, value.pageSize);
  }
  async upload(
    actor: Principal,
    file: Express.Multer.File | undefined,
    input: unknown,
  ) {
    const metadata = parse(
      z
        .object({
          source: z.string().trim().min(3).max(500),
          license: z.string().trim().min(3).max(500),
        })
        .strict(),
      input,
    );
    if (!file || file.size > 2 * 1024 * 1024)
      throw new BadRequestException(
        "Choose a PNG, JPEG or WebP image up to 2 MB.",
      );
    let bytes: Buffer, width: number, height: number;
    try {
      const image = sharp(file.buffer, {
        limitInputPixels: 16_777_216,
        failOn: "warning",
      });
      const info = await image.metadata();
      if (!["png", "jpeg", "webp"].includes(info.format ?? ""))
        throw new Error("Unsupported format");
      const output = await image
        .rotate()
        .resize({
          width: 2048,
          height: 2048,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toBuffer({ resolveWithObject: true });
      bytes = output.data;
      width = output.info.width;
      height = output.info.height;
    } catch {
      throw new BadRequestException({
        code: "INVALID_IMAGE",
        message: "This file is not a supported raster image.",
      });
    }
    const hash = createHash("sha256").update(bytes).digest("hex");
    return this.db.transaction(async (client) => {
      const {
        rows: [record],
      } = await client.query(
        `INSERT INTO mam_han.admin_media(filename,bytes,sha256,width,height,source,license,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(sha256) DO UPDATE SET sha256=EXCLUDED.sha256 RETURNING id`,
        [
          file.originalname.replace(/[\x00-\x1f/\\]/g, "_").slice(0, 120),
          bytes,
          hash,
          width,
          height,
          metadata.source,
          metadata.license,
          actor.id,
        ],
      );
      await audit(
        client,
        actor,
        "media.uploaded",
        "media",
        record.id,
        "Tải ảnh đã kiểm tra và tái mã hóa WebP.",
        { width, height },
      );
      return record;
    });
  }
  async file(id: string) {
    const {
      rows: [record],
    } = await this.db.query<{ bytes: Buffer }>(
      "SELECT bytes FROM mam_han.admin_media WHERE id=$1",
      [id],
    );
    if (!record) throw new NotFoundException();
    return record.bytes;
  }
  async remove(actor: Principal, id: string, input: unknown) {
    const { reason } = parse(
      z.object({ reason: reasonSchema }).strict(),
      input,
    );
    return this.db.transaction(async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(10482,11)');
      const references = await client.query(
        "SELECT 1 FROM mam_han.admin_content WHERE body->'mediaIds' ? $1 UNION ALL SELECT 1 FROM mam_han.admin_content_versions WHERE body->'mediaIds' ? $1 LIMIT 1",
        [id],
      );
      const {rows:[owner]}=await client.query<{created_by:string}>('SELECT created_by FROM mam_han.admin_media WHERE id=$1 FOR UPDATE',[id]);
      if(!owner)throw new NotFoundException();
      if(owner.created_by!==actor.id&&!actor.permissions.includes('System.Configure'))throw new ForbiddenException();
      if (references.rows.length)
        throw new ConflictException({
          code: "MEDIA_IN_USE",
          message: "This image is referenced by content.",
        });
      if (
        !(
          await client.query(
            "DELETE FROM mam_han.admin_media WHERE id=$1 RETURNING id",
            [id],
          )
        ).rows.length
      )
        throw new NotFoundException();
      await audit(client, actor, "media.deleted", "media", id, reason);
      return { deleted: true };
    });
  }
}
