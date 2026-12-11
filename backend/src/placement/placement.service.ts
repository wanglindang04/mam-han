import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { grade, shuffleOptions } from "../learning/grading";
import {
  nextPlacementQuestion,
  placementBank,
  placementLength,
  placementResult,
  type PlacementAnswer,
  type PlacementQuestion,
} from "./placement-bank";

interface PlacementRow {
  id: string;
  bank: PlacementQuestion[];
  answers: PlacementAnswer[];
  result: ReturnType<typeof placementResult> | null;
}
@Injectable()
export class PlacementService {
  constructor(private readonly db: DatabaseService) {}
  async latest(userId: string) {
    const {
      rows: [attempt],
    } = await this.db.query<PlacementRow>(
      "SELECT id,bank,answers,result FROM mam_han.placement_attempts WHERE user_id=$1 ORDER BY started_at DESC LIMIT 1",
      [userId],
    );
    return attempt ? this.snapshot(attempt) : null;
  }
  async start(userId: string) {
    return this.db.transaction(async (client) => {
      await client.query(
        "SELECT id FROM mam_han.users WHERE id=$1 FOR UPDATE",
        [userId],
      );
      let {
        rows: [attempt],
      } = await client.query<PlacementRow>(
        "SELECT id,bank,answers,result FROM mam_han.placement_attempts WHERE user_id=$1 AND completed_at IS NULL",
        [userId],
      );
      if (!attempt) {
        const result = await client.query<PlacementRow>(
          "INSERT INTO mam_han.placement_attempts(user_id,bank) VALUES($1,$2) RETURNING id,bank,answers,result",
          [userId, JSON.stringify(placementBank)],
        );
        attempt = result.rows[0];
      }
      return this.snapshot(attempt);
    });
  }
  async answer(
    userId: string,
    attemptId: string,
    questionId: string,
    value: string,
  ) {
    return this.db.transaction(async (client) => {
      const {
        rows: [attempt],
      } = await client.query<PlacementRow>(
        "SELECT id,bank,answers,result FROM mam_han.placement_attempts WHERE user_id=$1 AND id=$2 FOR UPDATE",
        [userId, attemptId],
      );
      if (!attempt) throw new NotFoundException();
      const existing = attempt.answers.find(
        (answer) => answer.questionId === questionId,
      );
      if (existing) {
        if (existing.value !== value)
          throw new ConflictException({
            code: "ANSWER_LOCKED",
            message: "Answer already recorded.",
          });
        return this.snapshot(attempt);
      }
      if (attempt.result)
        throw new ConflictException({
          code: "PLACEMENT_COMPLETE",
          message: "Placement is complete.",
        });
      const question = nextPlacementQuestion(attempt.bank, attempt.answers);
      if (question.id !== questionId)
        throw new ConflictException({
          code: "PLACEMENT_STALE",
          message: "Reload the current question.",
        });
      const correct = grade({ ...question, schemaVersion: 1 }, value);
      const answers = [
        ...attempt.answers,
        {
          questionId,
          value,
          correct,
          skill: question.skill,
          difficulty: question.difficulty,
        },
      ];
      const result =
        answers.length >= placementLength ? placementResult(answers) : null;
      await client.query(
        "UPDATE mam_han.placement_attempts SET answers=$2,result=$3,completed_at=CASE WHEN $3::jsonb IS NULL THEN NULL ELSE now() END WHERE id=$1",
        [
          attempt.id,
          JSON.stringify(answers),
          result ? JSON.stringify(result) : null,
        ],
      );
      return this.snapshot({ ...attempt, answers, result });
    });
  }
  private snapshot(attempt: PlacementRow) {
    const question = attempt.result
      ? null
      : nextPlacementQuestion(attempt.bank, attempt.answers);
    return {
      id: attempt.id,
      answered: attempt.answers.length,
      total: placementLength,
      completed: !!attempt.result,
      result: attempt.result,
      question: question
        ? {
            id: question.id,
            type: question.type,
            schemaVersion: 1,
            prompt: question.prompt,
            cue: question.cue,
            answer: null,
            options: shuffleOptions(question.options, attempt.id, question.id),
          }
        : null,
    };
  }
}
