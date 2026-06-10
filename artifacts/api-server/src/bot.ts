import { Telegraf, Context } from "telegraf";
import { logger } from "./lib/logger";

const token = process.env["TELEGRAM_BOT_TOKEN"];

if (!token) {
  throw new Error("TELEGRAM_BOT_TOKEN environment variable is required.");
}

export const bot = new Telegraf(token);

bot.start((ctx: Context) => {
  const name = ctx.from?.first_name ?? "друг";
  ctx.reply(
    `👋 Привет, ${name}!\n\nЯ бот-помощник. Вот что я умею:\n\n` +
      `/help — список команд\n` +
      `/about — информация о боте\n` +
      `/echo <текст> — повторить ваше сообщение\n` +
      `/time — текущее время и дата`,
  );
});

bot.help((ctx: Context) => {
  ctx.reply(
    `📋 *Доступные команды:*\n\n` +
      `/start — приветствие\n` +
      `/help — этот список\n` +
      `/about — информация о боте\n` +
      `/echo <текст> — повторить сообщение\n` +
      `/time — текущее время`,
    { parse_mode: "Markdown" },
  );
});

bot.command("about", (ctx: Context) => {
  ctx.reply(
    `ℹ️ *О боте*\n\n` +
      `Этот бот создан на Replit с помощью библиотеки Telegraf.\n\n` +
      `Версия: 1.0.0`,
    { parse_mode: "Markdown" },
  );
});

bot.command("echo", (ctx: Context) => {
  const message = ctx.message && "text" in ctx.message ? ctx.message.text : "";
  const text = message.replace(/^\/echo\s*/i, "").trim();
  if (!text) {
    ctx.reply("Напишите текст после команды. Например: /echo Привет мир");
    return;
  }
  ctx.reply(`🔁 ${text}`);
});

bot.command("time", (ctx: Context) => {
  const now = new Date();
  const formatted = now.toLocaleString("ru-RU", {
    timeZone: "Europe/Moscow",
    dateStyle: "full",
    timeStyle: "medium",
  });
  ctx.reply(`🕐 Текущее время (МСК):\n${formatted}`);
});

bot.on("text", (ctx: Context) => {
  ctx.reply(
    `Я получил ваше сообщение, но не знаю эту команду.\nНапишите /help чтобы увидеть список команд.`,
  );
});

export async function startBot(): Promise<void> {
  await bot.launch();
  logger.info("Telegram bot started (long polling)");

  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));
}
