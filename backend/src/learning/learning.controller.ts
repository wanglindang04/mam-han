import { Body, Controller, Get, Header, HttpCode, Param, ParseUUIDPipe, Post, Put, Query, Req } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { RequirePermissions } from "../identity/access.guard";
import type { SessionRequest } from "../identity/session";
import { AttemptService } from "./attempt.service";
import { AnswerDto, ReviewQuery } from "./learning.dto";
import { LearningService } from "./learning.service";
import { SubmissionService } from "./submission.service";

@ApiTags("Learning")
@ApiCookieAuth()
@RequirePermissions("Learning.Use")
@Controller()
export class LearningController {
  constructor(
    private readonly learning: LearningService,
    private readonly attempts: AttemptService,
    private readonly submissions: SubmissionService,
  ) {}

  @Get("learning/home")
  home(@Req() request: SessionRequest) {
    return this.learning.home(request.principal.id);
  }

  @Get("learning/input-lexicon")
  @Header("Cache-Control", "private, max-age=3600")
  inputLexicon() {
    return this.learning.inputLexicon();
  }

  @Get("review/queue")
  review(@Req() request: SessionRequest, @Query() query: ReviewQuery) {
    return this.learning.review(request.principal.id, query);
  }

  @Post("lessons/:lessonId/attempts")
  @HttpCode(200)
  start(@Req() request: SessionRequest, @Param("lessonId") lessonId: string) {
    return this.attempts.start(request.principal.id, lessonId);
  }

  @Get("attempts/:attemptId")
  snapshot(@Req() request: SessionRequest, @Param("attemptId", ParseUUIDPipe) attemptId: string) {
    return this.attempts.snapshot(request.principal.id, attemptId);
  }

  @Put("attempts/:attemptId/answers/:exerciseId")
  answer(
    @Req() request: SessionRequest,
    @Param("attemptId", ParseUUIDPipe) attemptId: string,
    @Param("exerciseId", ParseUUIDPipe) exerciseId: string,
    @Body() input: AnswerDto,
  ) {
    return this.attempts.saveAnswer(request.principal.id, attemptId, exerciseId, input.value);
  }

  @Post("attempts/:attemptId/submit")
  @HttpCode(200)
  submit(@Req() request: SessionRequest, @Param("attemptId", ParseUUIDPipe) attemptId: string) {
    return this.submissions.submit(request.principal.id, attemptId);
  }

  @Get("attempts/:attemptId/result")
  result(@Req() request: SessionRequest, @Param("attemptId", ParseUUIDPipe) attemptId: string) {
    return this.attempts.result(request.principal.id, attemptId);
  }
}
