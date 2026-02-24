export interface NotificationContent {
  subject: string;
  emailHtml: string;
  slackText: string;
  teamsTitle: string;
  teamsText: string;
}

function wrapEmailHtml(title: string, body: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #f8f9fa; border-radius: 8px; padding: 24px; margin-bottom: 16px;">
        <h2 style="margin: 0 0 8px; color: #1a1a2e;">${title}</h2>
      </div>
      <div style="padding: 16px 0;">${body}</div>
      <div style="border-top: 1px solid #e5e7eb; padding-top: 12px; margin-top: 24px;">
        <p style="font-size: 12px; color: #9ca3af;">People Intelligence Center</p>
      </div>
    </div>
  `;
}

export function burnoutAlertTemplate(data: {
  employeeName: string;
  riskScore: number;
  managerName: string;
}): NotificationContent {
  const level = data.riskScore >= 0.8 ? "Critical" : "High";
  return {
    subject: `[${level} Burnout Risk] ${data.employeeName}`,
    emailHtml: wrapEmailHtml(
      `Burnout Risk Alert - ${level}`,
      `<p><strong>${data.employeeName}</strong> has a burnout risk score of <strong>${Math.round(data.riskScore * 100)}%</strong>.</p>
       <p>Manager: ${data.managerName}</p>
       <p>Please schedule a check-in to discuss workload and wellbeing.</p>`
    ),
    slackText: `:warning: *Burnout Alert* — ${data.employeeName} has a ${level.toLowerCase()} burnout risk (${Math.round(data.riskScore * 100)}%). Manager: ${data.managerName}`,
    teamsTitle: `Burnout Risk Alert - ${level}`,
    teamsText: `**${data.employeeName}** has a burnout risk score of **${Math.round(data.riskScore * 100)}%**. Manager: ${data.managerName}. Please schedule a check-in.`,
  };
}

export function feedbackReceivedTemplate(data: {
  fromName: string;
  toName: string;
  type: string;
}): NotificationContent {
  const typeLabel = data.type === "PRAISE" ? "Praise" : data.type === "CONSTRUCTIVE" ? "Constructive Feedback" : "Suggestion";
  return {
    subject: `New ${typeLabel} from ${data.fromName}`,
    emailHtml: wrapEmailHtml(
      `New ${typeLabel}`,
      `<p><strong>${data.fromName}</strong> sent you ${typeLabel.toLowerCase()}.</p>
       <p>Log in to People Intelligence Center to view the full feedback.</p>`
    ),
    slackText: `:speech_balloon: *New ${typeLabel}* — ${data.fromName} sent feedback to ${data.toName}`,
    teamsTitle: `New ${typeLabel}`,
    teamsText: `**${data.fromName}** sent ${typeLabel.toLowerCase()} to **${data.toName}**.`,
  };
}

export function surveyReminderTemplate(data: {
  surveyTitle: string;
  daysLeft: number;
}): NotificationContent {
  return {
    subject: `Survey Reminder: ${data.surveyTitle}`,
    emailHtml: wrapEmailHtml(
      "Survey Reminder",
      `<p>The survey <strong>"${data.surveyTitle}"</strong> is waiting for your response.</p>
       <p>${data.daysLeft > 0 ? `You have <strong>${data.daysLeft} days</strong> remaining.` : "The deadline is approaching."}</p>
       <p>Log in to complete the survey.</p>`
    ),
    slackText: `:clipboard: *Survey Reminder* — "${data.surveyTitle}" needs your response. ${data.daysLeft > 0 ? `${data.daysLeft} days remaining.` : "Deadline approaching."}`,
    teamsTitle: "Survey Reminder",
    teamsText: `The survey **"${data.surveyTitle}"** is waiting for your response. ${data.daysLeft > 0 ? `${data.daysLeft} days remaining.` : "Deadline approaching."}`,
  };
}

export function reviewDeadlineTemplate(data: {
  cycleName: string;
  daysLeft: number;
  pendingCount: number;
}): NotificationContent {
  return {
    subject: `Review Deadline: ${data.cycleName} (${data.daysLeft} days left)`,
    emailHtml: wrapEmailHtml(
      "Review Deadline Approaching",
      `<p>The review cycle <strong>"${data.cycleName}"</strong> ends in <strong>${data.daysLeft} days</strong>.</p>
       <p>You have <strong>${data.pendingCount} pending review(s)</strong> to complete.</p>`
    ),
    slackText: `:alarm_clock: *Review Deadline* — "${data.cycleName}" ends in ${data.daysLeft} days. ${data.pendingCount} review(s) pending.`,
    teamsTitle: "Review Deadline Approaching",
    teamsText: `The review cycle **"${data.cycleName}"** ends in **${data.daysLeft} days**. You have **${data.pendingCount}** pending review(s).`,
  };
}

export function oneOnOneReminderTemplate(data: {
  withName: string;
  scheduledAt: string;
}): NotificationContent {
  return {
    subject: `1-on-1 Reminder: Tomorrow with ${data.withName}`,
    emailHtml: wrapEmailHtml(
      "1-on-1 Meeting Reminder",
      `<p>You have a 1-on-1 meeting scheduled with <strong>${data.withName}</strong> tomorrow at <strong>${data.scheduledAt}</strong>.</p>`
    ),
    slackText: `:calendar: *1-on-1 Reminder* — Meeting with ${data.withName} tomorrow at ${data.scheduledAt}`,
    teamsTitle: "1-on-1 Meeting Reminder",
    teamsText: `You have a 1-on-1 with **${data.withName}** tomorrow at **${data.scheduledAt}**.`,
  };
}

export function okrDueSoonTemplate(data: {
  objectiveTitle: string;
  daysLeft: number;
  progress: number;
}): NotificationContent {
  return {
    subject: `OKR Due Soon: ${data.objectiveTitle}`,
    emailHtml: wrapEmailHtml(
      "OKR Deadline Approaching",
      `<p>Your objective <strong>"${data.objectiveTitle}"</strong> is due in <strong>${data.daysLeft} days</strong>.</p>
       <p>Current progress: <strong>${Math.round(data.progress)}%</strong></p>`
    ),
    slackText: `:dart: *OKR Due Soon* — "${data.objectiveTitle}" due in ${data.daysLeft} days (${Math.round(data.progress)}% complete)`,
    teamsTitle: "OKR Deadline Approaching",
    teamsText: `Your objective **"${data.objectiveTitle}"** is due in **${data.daysLeft} days**. Progress: **${Math.round(data.progress)}%**`,
  };
}

export function trainingDueTemplate(data: {
  trainingTitle: string;
  enrolledDaysAgo: number;
}): NotificationContent {
  return {
    subject: `Training Reminder: ${data.trainingTitle}`,
    emailHtml: wrapEmailHtml(
      "Training Reminder",
      `<p>You enrolled in <strong>"${data.trainingTitle}"</strong> ${data.enrolledDaysAgo} days ago and haven't completed it yet.</p>
       <p>Log in to continue your training.</p>`
    ),
    slackText: `:books: *Training Reminder* — "${data.trainingTitle}" enrolled ${data.enrolledDaysAgo} days ago, not yet completed.`,
    teamsTitle: "Training Reminder",
    teamsText: `You enrolled in **"${data.trainingTitle}"** ${data.enrolledDaysAgo} days ago. Please complete your training.`,
  };
}
