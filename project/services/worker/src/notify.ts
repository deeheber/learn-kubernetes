import { PublishCommand, SNSClient } from "@aws-sdk/client-sns";
import type { Config } from "./config.ts";
import type { PendingFinal } from "./db.ts";

export interface Message {
  subject: string;
  body: string;
}

export function finalMessage(game: PendingFinal, followed: string[], standing: string | undefined, timeZone: string): Message {
  const homeFollowed = followed.includes(game.homeCode);
  const us = homeFollowed
    ? { name: game.homeName, goals: game.homeGoals }
    : { name: game.awayName, goals: game.awayGoals };
  const them = homeFollowed
    ? { name: game.awayName, goals: game.awayGoals }
    : { name: game.homeName, goals: game.homeGoals };

  const verb = us.goals > them.goals ? "beat" : "lost to";
  const where = homeFollowed ? "at home" : "on the road";
  const lines = [
    `${us.name} ${verb} ${them.name} ${us.goals}-${them.goals} ${where}.`,
    `${game.statusDetail}, ${game.startsAt.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone })}.`,
  ];
  if (standing) lines.push("", standing);

  return {
    // SNS email subjects are limited to 100 characters.
    subject: `${us.name} ${us.goals}, ${them.name} ${them.goals} (${game.statusDetail})`.slice(0, 100),
    body: lines.join("\n"),
  };
}

export async function send(cfg: Config, message: Message): Promise<void> {
  if (cfg.notifyMode === "log") {
    console.log(`[notify] ${message.subject}\n${message.body}`);
    return;
  }
  const { MessageId } = await new SNSClient({}).send(
    new PublishCommand({ TopicArn: cfg.snsTopicArn, Subject: message.subject, Message: message.body }),
  );
  console.log(`[notify] published "${message.subject}" as ${MessageId}`);
}
