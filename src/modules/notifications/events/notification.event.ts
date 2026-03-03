// Rule 39: Event class must have a constructor that accepts the payload object
export class NotificationEvent {
  constructor(public readonly payload: {
    notificationId: string;
    userId: string;
    type: string;
    message: string;
    sendEmail: boolean;
  }) {}
}
