import os
import telebot

# El token se lee de una variable de entorno, nunca se escribe en el código
TOKEN = os.environ.get("TELEGRAM_TOKEN")
if not TOKEN:
    raise SystemExit("Falta la variable de entorno TELEGRAM_TOKEN")

bot = telebot.TeleBot(TOKEN)

@bot.message_handler(commands=['start', 'help'])
def enviar_bienvenida(message):
    bot.reply_to(message, "¡Hola! Soy tu nuevo chatbot básico programado en Python. ¿En qué puedo ayudarte hoy?")

@bot.message_handler(func=lambda message: True)
def responder_texto(message):
    texto_recibido = message.text
    respuesta = f"Dijiste: '{texto_recibido}'. ¡Mensaje recibido con éxito!"
    bot.reply_to(message, respuesta)

if __name__ == '__main__':
    print("Iniciando el bot...")
    bot.infinity_polling()