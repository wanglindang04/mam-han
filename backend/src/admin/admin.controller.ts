import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";
import { RequirePermissions } from "../identity/access.guard";
import type { SessionRequest } from "../identity/session";
import { DatabaseService } from "../database/database.service";
import { AdminContentService } from "./admin-content.service";
import { AdminUsersService } from "./admin-users.service";
import { AdminDashboardService } from "./admin-dashboard.service";
import { AdminOpsService } from "./admin-ops.service";
import { AdminMediaService } from "./admin-media.service";
import { AdminMapService } from "./admin-map.service";
import { JourneyConfigService } from "./journey-config.service";
import { pageSchema, parse } from "./admin-common";

@ApiTags("Admin")
@ApiCookieAuth()
@RequirePermissions("Admin.Access")
@Controller("admin")
export class AdminController {
  constructor(
    private readonly dashboard: AdminDashboardService,
    private readonly content: AdminContentService,
    private readonly users: AdminUsersService,
    private readonly ops: AdminOpsService,
    private readonly media: AdminMediaService,
    private readonly map: AdminMapService,
    private readonly journey: JourneyConfigService,
    private readonly db: DatabaseService,
  ) {}
  @Get("dashboard") @RequirePermissions("Admin.Dashboard") overview() {
    return this.dashboard.overview();
  }
  @Get("audit") @RequirePermissions("Audit.Read") audit(
    @Query() query: unknown,
  ) {
    return this.dashboard.audit(query);
  }
  @Get("users") @RequirePermissions("User.SupportRead") userList(
    @Query() query: unknown,
  ) {
    return this.users.list(query);
  }
  @Get("users/:id") @RequirePermissions("User.SupportRead") user(
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.users.detail(id);
  }
  @Post("users") @RequirePermissions("User.Manage") createUser(
    @Req() request: SessionRequest,
    @Body() body: unknown,
  ) {
    return this.users.create(request.principal, body);
  }
  @Patch("users/:id") @RequirePermissions("User.Manage") updateUser(
    @Req() request: SessionRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.users.update(request.principal, id, body);
  }
  @Put("users/:id/roles") @RequirePermissions("User.AssignRole") rolesForUser(
    @Req() request: SessionRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.users.assignRoles(request.principal, id, body);
  }
  @Post("users/:id/revoke-sessions") @RequirePermissions("User.Manage") revoke(
    @Req() request: SessionRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.users.revoke(request.principal, id, body);
  }
  @Get("roles") @RequirePermissions("User.SupportRead") roles() {
    return this.users.roles();
  }
  @Get("content") @RequirePermissions("Content.Read") contentList(
    @Query() query: unknown,
  ) {
    return this.content.list(query);
  }
  @Get("content/:id") @RequirePermissions("Content.Read") contentDetail(
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.content.detail(id);
  }
  @Post("content") @RequirePermissions("Content.CreateDraft") create(
    @Req() request: SessionRequest,
    @Body() body: unknown,
  ) {
    return this.content.create(request.principal, body);
  }
  @Patch("content/:id") @RequirePermissions("Content.Edit") update(
    @Req() request: SessionRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.content.update(request.principal, id, body);
  }
  @Post("content/:id/actions") @HttpCode(200) action(
    @Req() request: SessionRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.content.action(request.principal, id, body);
  }
  @Post("content/import")
  @HttpCode(200)
  @RequirePermissions("Content.CreateDraft")
  import(@Req() request: SessionRequest, @Body() body: unknown) {
    return this.content.import(request.principal, body);
  }
  @Get("targets") @RequirePermissions("Content.Read") async targets(
    @Query() query: unknown,
  ) {
    const value = parse(pageSchema, query);
    return (
      await this.db.query(
        "SELECT id,glyph,pinyin,meaning_vi AS meaning FROM mam_han.review_targets WHERE glyph ILIKE $1 OR id ILIKE $1 ORDER BY id LIMIT $2",
        [`%${value.q}%`, value.pageSize],
      )
    ).rows;
  }
  @Get("lesson-options")
  @RequirePermissions("Content.Read")
  async lessonOptions() {
    return (
      await this.db.query(
        'SELECT id,title,position,prerequisite_id AS "prerequisiteId",retired_at IS NOT NULL AS retired FROM mam_han.lessons WHERE NOT guest_trial ORDER BY position LIMIT 500',
      )
    ).rows;
  }
  @Get("journey-config")
  @RequirePermissions("Curriculum.Manage")
  journeyEditor() {
    return this.journey.editor();
  }
  @Put("journey-config") @RequirePermissions("Curriculum.Manage") saveJourney(
    @Req() request: SessionRequest,
    @Body() body: unknown,
  ) {
    return this.journey.save(request.principal, body);
  }
  @Get("map") @RequirePermissions("Curriculum.Manage") mapLayout() {
    return this.map.get();
  }
  @Put("map") @RequirePermissions("Curriculum.Manage") saveMap(
    @Req() request: SessionRequest,
    @Body() body: unknown,
  ) {
    return this.map.save(request.principal, body);
  }
  @Get("media") @RequirePermissions("Media.Read") mediaList(
    @Query() query: unknown,
  ) {
    return this.media.list(query);
  }
  @Post("media")
  @RequirePermissions("Media.Manage")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 2 },
    }),
  )
  upload(
    @Req() request: SessionRequest,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: unknown,
  ) {
    return this.media.upload(request.principal, file, body);
  }
  @Get("media/:id/file") @RequirePermissions("Media.Read") async mediaFile(
    @Param("id", ParseUUIDPipe) id: string,
    @Res() response: Response,
  ) {
    response.type("image/webp").setHeader("X-Content-Type-Options", "nosniff");
    response.send(await this.media.file(id));
  }
  @Delete("media/:id") @RequirePermissions("Media.Manage") deleteMedia(
    @Req() request: SessionRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.media.remove(request.principal, id, body);
  }
  @Get("cases") @RequirePermissions("Case.Manage") cases(
    @Query() query: unknown,
  ) {
    return this.ops.cases(query);
  }
  @Post("cases") @RequirePermissions("Case.Manage") createCase(
    @Req() request: SessionRequest,
    @Body() body: unknown,
  ) {
    return this.ops.createCase(request.principal, body);
  }
  @Patch("cases/:id") @RequirePermissions("Case.Manage") updateCase(
    @Req() request: SessionRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.ops.updateCase(request.principal, id, body);
  }
  @Get("system") @RequirePermissions("System.Configure") system() {
    return this.ops.system();
  }
  @Put("system/:key") @RequirePermissions("System.Configure") setting(
    @Req() request: SessionRequest,
    @Param("key") key: string,
    @Body() body: unknown,
  ) {
    return this.ops.setting(request.principal, key, body);
  }
}

@ApiTags("Learning")
@RequirePermissions("Learning.Use")
@Controller("learning")
export class WorldLayoutController {
  constructor(
    private readonly map: AdminMapService,
    private readonly journey: JourneyConfigService,
  ) {}
  @Get("journey-config") journeyConfig() {
    return this.journey.get();
  }
  @Get("world-layout") get() {
    return this.map.get();
  }
}
