import { SESClient, SendEmailCommand, SendEmailCommandInput } from "@aws-sdk/client-ses";

const sesClient = new SESClient({});

async function sendEmail(args: {
    toAddress: string;
    fromAddress: string;
    replyToAddress: string;
    subject: string;
    body: string;
}): Promise<void> {
    const params: SendEmailCommandInput = {
        Destination: {
            ToAddresses: [args.toAddress],
        },
        Message: {
            Body: {
                Text: { Data: args.body },
            },

            Subject: { Data: args.subject },
        },
        Source: args.fromAddress,
        ReplyToAddresses: [args.replyToAddress],
    };

    await sesClient.send(new SendEmailCommand(params));
}

export { sendEmail };
