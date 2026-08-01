import { createRequire } from "module";
import Subscription from "../models/subscription.model";
import dayjs from "dayjs";

const REMINDERS = [7, 5, 2, 1];

const require = createRequire(import.meta.url);
const { serve } = require("@upstash/workflow/express");

export const sendReminders = serve(async (context) => {
  // Same as: subscriptionId = context.requestPayload.subscriptionId;
  const { subscriptionId } = context.requestPayload;
  const subscription = await fetchSubscription(context, subscriptionId);

  if (!subscription || subscription.status === "active") return;

  // Get the renewal date
  const renewalDate = dayjs(subscription.renewalDate);

  // If the renewal date has passed, stop the workflow
  if (renewalDate.isBefore(dayjs())) {
    console.log(
      `Renewal date for subscription ${subscriptionId} has passed. Stopping reminder workflow...`,
    );
    return;
  }

  for (const daysBefore of REMINDERS) {
    // Example: renewalDate = 22 feb, reminderDate = 15 feb => 17, 20, 21
    const reminderDate = renewalDate.subtract(daysBefore, "day");

    if (reminderDate.isAfter(dayjs())) {
      await sleepUntilReminder(
        context,
        `Reminder ${daysBefore} days before`,
        reminderDate,
      );
    }

    await triggerReminder(context, `Reminder ${daysBefore} days before`);
  }
});

// ==================

const fetchSubscription = async (context, subscriptionId) => {
  const subscription = await context.run("Get Subscription", () => {
    return Subscription.find(subscriptionId).populate("user", "name email");
  });

  return subscription;
};

const sleepUntilReminder = async (context, label, date) => {
  console.log(`Sleeping until ${label} reminder at ${date}`);
  await context.sleepUntil(label, date.toDate());
};

const triggerReminder = async (context, label) => {
  //
  return await context.run(label, () => {
    console.log(`Triggering ${label} reminder...`);
    // Send email, SMS, push notification
  });
};
