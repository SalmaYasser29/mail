from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom User model extending AbstractUser.
    Email will also be used as the login username.
    """
    pass


class Email(models.Model):
    """
    Email model representing each email in the system.
    - `user` is the owner of this email (for inbox or sent view)
    - `sender` is the original sender
    - `recipients` is a many-to-many field for email receivers
    - `read` tracks if the user has read the email
    - `archived` tracks if the email is archived
    """
    user = models.ForeignKey(
        "User",
        on_delete=models.CASCADE,
        related_name="emails"
    )
    sender = models.ForeignKey(
        "User",
        on_delete=models.PROTECT,
        related_name="emails_sent"
    )
    recipients = models.ManyToManyField(
        "User",
        related_name="emails_received"
    )
    subject = models.CharField(max_length=255)
    body = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    read = models.BooleanField(default=False)
    archived = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.subject} | From: {self.sender.email} | To: {', '.join([u.email for u in self.recipients.all()])}"

    def serialize(self):
        """
        Serialize email object for JSON response.
        """
        return {
            "id": self.id,
            "sender": self.sender.email,
            "recipients": [user.email for user in self.recipients.all()],
            "subject": self.subject,
            "body": self.body,
            "timestamp": self.timestamp.strftime("%b %d %Y, %I:%M %p"),
            "read": self.read,
            "archived": self.archived
        }
