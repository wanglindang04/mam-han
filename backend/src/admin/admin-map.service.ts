import { ConflictException, Injectable } from "@nestjs/common";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { DatabaseService } from "../database/database.service";
import type { Principal } from "../identity/session";
import { audit, parse, reasonSchema, stale } from "./admin-common";

const coordinate = z.number().min(0).max(1);
const point = z.object({ x: coordinate, y: coordinate }).strict();
const layoutSchema = z
  .object({
    size: z
      .object({ width: z.literal(1536), height: z.literal(1024) })
      .strict(),
    overview: point,
    // Tranh bản đồ vẽ liền (public/art/world/<background>.webp); thiếu = bố cục ghép mảnh cũ.
    background: z.enum(["village-map"]).optional(),
    scenery: z
      .array(
        z
          .object({
            id: z.string().min(1).max(50),
            asset: z.enum(["bank", "bridge", "gate", "school", "shore"]),
            layer: z.enum(["ground", "landmark"]),
            x: coordinate,
            y: coordinate,
            width: z.number().min(0.01).max(1),
            rotation: z.number().min(-180).max(180),
            flip: z.boolean().optional(),
          })
          .strict(),
      )
      .max(40),
    pins: z
      .array(
        z
          .object({
            lessonId: z.string().min(1).max(100),
            x: coordinate,
            y: coordinate,
          })
          .strict(),
      )
      .min(1)
      .max(200),
    routes: z
      .array(
        z
          .object({
            from: z.string().min(1).max(100),
            to: z.string().min(1).max(100),
            control1: point,
            control2: point,
          })
          .strict(),
      )
      .max(400),
  })
  .strict();
@Injectable()
export class AdminMapService {
  constructor(private readonly db: DatabaseService) {}
  async get() {
    const {
      rows: [row],
    } = await this.db.query<{ value: unknown; revision: number }>(
      "SELECT value,revision FROM mam_han.runtime_settings WHERE key='worldMap'",
    );
    return {
      layout:
        row?.value ??
        JSON.parse(
          readFileSync(join(__dirname, "../../seed/world-map-v1.json"), "utf8"),
        ),
      revision: row?.revision ?? 0,
    };
  }
  async save(actor: Principal, input: unknown) {
    const value = parse(
      z
        .object({
          revision: z.number().int().min(0),
          reason: reasonSchema,
          layout: layoutSchema,
        })
        .strict(),
      input,
    );
    const ids = value.layout.pins.map((pin) => pin.lessonId);
    const set = new Set(ids);
    if (
      set.size !== ids.length ||
      new Set(value.layout.scenery.map((item) => item.id)).size !==
        value.layout.scenery.length ||
      value.layout.routes.some(
        (route) =>
          !set.has(route.from) || !set.has(route.to) || route.from === route.to,
      )
    )
      throw new ConflictException({
        code: "INVALID_MAP",
        message: "Map pins and route endpoints must be unique and valid.",
      });
    return this.db.transaction(async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(10482,12)");
      const valid = await client.query(
        "SELECT id FROM mam_han.lessons WHERE id=ANY($1::text[]) AND NOT guest_trial AND retired_at IS NULL",
        [ids],
      );
      if (valid.rows.length !== ids.length)
        throw new ConflictException({
          code: "MISSING_LESSON",
          message: "The map contains unavailable lessons.",
        });
      const current = await client.query<{ revision: number }>(
        "SELECT revision FROM mam_han.runtime_settings WHERE key='worldMap' FOR UPDATE",
      );
      if ((current.rows[0]?.revision ?? 0) !== value.revision) throw stale();
      const result = await client.query(
        `INSERT INTO mam_han.runtime_settings(key,value,updated_by) VALUES('worldMap',$1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,revision=mam_han.runtime_settings.revision+1,updated_by=$2,updated_at=now() RETURNING revision`,
        [JSON.stringify(value.layout), actor.id],
      );
      await audit(
        client,
        actor,
        "map.updated",
        "map",
        "worldMap",
        value.reason,
        { pins: ids.length },
      );
      return { revision: result.rows[0].revision };
    });
  }
}
