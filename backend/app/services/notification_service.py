from email.message import EmailMessage
import smtplib


# ===============================
# EMAIL NOTIFICATION
# ===============================

def send_email(
    receiver_email,
    subject,
    message
):

    try:

        sender_email = "your_email@gmail.com"
        sender_password = "your_app_password"


        email = EmailMessage()

        email["From"] = sender_email

        email["To"] = receiver_email

        email["Subject"] = subject


        email.set_content(message)



        with smtplib.SMTP_SSL(
            "smtp.gmail.com",
            465
        ) as smtp:


            smtp.login(
                sender_email,
                sender_password
            )


            smtp.send_message(email)



        print(
            "Email sent successfully"
        )


    except Exception as e:


        print(
            "Email error:",
            e
        )






# ===============================
# SMS NOTIFICATION
# ===============================

def send_sms(
    phone,
    message
):

    try:


        # Twilio will be added here

        print(
            "SMS sent to:",
            phone
        )

        print(message)



    except Exception as e:

        print(
            "SMS error:",
            e
        )







# ===============================
# WHATSAPP NOTIFICATION
# ===============================

def send_whatsapp(
    phone,
    message
):


    try:


        # Twilio WhatsApp API will be added here


        print(
            "WhatsApp sent to:",
            phone
        )

        print(message)



    except Exception as e:


        print(
            "WhatsApp error:",
            e
        )







# ===============================
# MAIN NOTIFICATION FUNCTION
# ===============================


def send_all_notifications(
    email,
    phone,
    subject,
    message
):


    if email:

        send_email(
            email,
            subject,
            message
        )



    if phone:

        send_sms(
            phone,
            message
        )


        send_whatsapp(
            phone,
            message
        )