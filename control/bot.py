"""Entrypoint — wires handlers to python-telegram-bot Application."""
import asyncio
from telegram.ext import (
    ApplicationBuilder, CommandHandler, CallbackQueryHandler,
)

from config import TG_BOT_TOKEN
from handlers import (
    cmd_start, cmd_pair, cmd_groups, cmd_crush, cmd_job,
    cmd_cancel, cmd_status, cmd_logout, cmd_features, cmd_pick,
    on_callback,
)


def main():
    # Python 3.14: run_polling() calls asyncio.get_event_loop() internally.
    # Ensure a loop exists before it does.
    try:
        asyncio.get_event_loop()
    except RuntimeError:
        asyncio.set_event_loop(asyncio.new_event_loop())

    app = ApplicationBuilder().token(TG_BOT_TOKEN).concurrent_updates(True).build()

    app.add_handler(CommandHandler("start", cmd_start))
    app.add_handler(CommandHandler("pair", cmd_pair))
    app.add_handler(CommandHandler("groups", cmd_groups))
    app.add_handler(CommandHandler("crush", cmd_crush))
    app.add_handler(CommandHandler("job", cmd_job))
    app.add_handler(CommandHandler("cancel", cmd_cancel))
    app.add_handler(CommandHandler("status", cmd_status))
    app.add_handler(CommandHandler("logout", cmd_logout))
    app.add_handler(CommandHandler("features", cmd_features))
    app.add_handler(CommandHandler("pick", cmd_pick))
    app.add_handler(CallbackQueryHandler(on_callback))

    print("[bot] polling…")
    app.run_polling(drop_pending_updates=True)


if __name__ == "__main__":
    main()
