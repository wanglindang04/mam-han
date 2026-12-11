import { BadRequestException, Injectable } from "@nestjs/common";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { DatabaseService } from "../database/database.service";
import type { Principal } from "../identity/session";
import { audit, parse, reasonSchema, stale } from "./admin-common";

const chunkNames = [
  "chunk-start",
  "chunk-bamboo",
  "chunk-stream",
  "chunk-teahouse",
  "chunk-pagoda",
  "chunk-mist",
] as const;
const configSchema = z
  .object({
    loopChunks: z
      .array(
        z.enum([
          "chunk-bamboo",
          "chunk-stream",
          "chunk-teahouse",
          "chunk-pagoda",
        ]),
      )
      .min(1)
      .max(8),
    stopIndexes: z.partialRecord(
      z.enum(chunkNames),
      z.tuple([
        z.number().int().nonnegative(),
        z.number().int().nonnegative(),
        z.number().int().nonnegative(),
      ]),
    ),
  })
  .strict();
@Injectable()
export class JourneyConfigService {
  constructor(private readonly db: DatabaseService) {}
  private catalog() {
    return JSON.parse(
      readFileSync(
        join(__dirname, "../../seed/journey-chunks-v1.json"),
        "utf8",
      ),
    ) as {
      size: { width: number; height: number };
      chunks: Record<
        string,
        {
          trail: number[][];
          stops: { x: number; y: number }[];
          stopIndexes: number[];
        }
      >;
    };
  }
  async get() {
    const {
      rows: [row],
    } = await this.db.query<{
      value: z.infer<typeof configSchema>;
      revision: number;
    }>(
      "SELECT value,revision FROM mam_han.runtime_settings WHERE key='journeyMap'",
    );
    return {
      revision: row?.revision ?? 0,
      config: row?.value ?? {
        loopChunks: [
          "chunk-bamboo",
          "chunk-stream",
          "chunk-teahouse",
          "chunk-pagoda",
        ],
        stopIndexes: {},
      },
    };
  }
  async editor() {
    return { ...(await this.get()), catalog: this.catalog() };
  }
  async save(actor: Principal, input: unknown) {
    const value = parse(
      z
        .object({
          revision: z.number().int().min(0),
          reason: reasonSchema,
          config: configSchema,
        })
        .strict(),
      input,
    );
    const catalog = this.catalog();
    for (const [name, indexes] of Object.entries(value.config.stopIndexes)) {
      if (!indexes) continue;
      const entry = catalog.chunks[name];
      if (
        indexes.some(
          (index, i) =>
            index >= entry.trail.length ||
            (i > 0 && index <= indexes[i - 1]) ||
            entry.trail[index][1] < 140 ||
            entry.trail[index][1] > catalog.size.height - 140,
        )
      )
        throw new BadRequestException({
          code: "INVALID_MAP",
          message: "Choose three ordered stop points inside the painted trail.",
        });
    }
    return this.db.transaction(async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(10482,13)");
      const current = await client.query<{ revision: number }>(
        "SELECT revision FROM mam_han.runtime_settings WHERE key='journeyMap' FOR UPDATE",
      );
      if ((current.rows[0]?.revision ?? 0) !== value.revision) throw stale();
      const {
        rows: [row],
      } = await client.query(
        "INSERT INTO mam_han.runtime_settings(key,value,updated_by) VALUES('journeyMap',$1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,revision=mam_han.runtime_settings.revision+1,updated_by=$2,updated_at=now() RETURNING revision",
        [JSON.stringify(value.config), actor.id],
      );
      await audit(
        client,
        actor,
        "journey.config_updated",
        "map",
        "journeyMap",
        value.reason,
        {
          loopChunks: value.config.loopChunks,
          customChunks: Object.keys(value.config.stopIndexes),
        },
      );
      return row;
    });
  }
}
