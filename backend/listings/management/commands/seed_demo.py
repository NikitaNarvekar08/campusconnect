import io
import textwrap
import uuid
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageColor, ImageDraw, ImageFont

from accounts.models import Campus
from listings.models import Category, Listing

User = get_user_model()

DEMO_PASSWORD = "DemoPass#2026"
DEMO_EMAIL_PREFIX = "demo."

CAMPUSES = ["Test College", "Riverside Institute of Technology"]

# (email, full name, index into CAMPUSES)
SELLERS = [
    ("demo.aarav@college.test", "Aarav Mehta", 0),
    ("demo.diya@college.test", "Diya Nair", 1),
    ("demo.kabir@college.test", "Kabir Shah", 0),
]

CATEGORY_COLORS = {
    "books": "#1b2c5e",
    "electronics": "#0e8f83",
    "stationery": "#5b4bb7",
    "lab-equipment": "#a8483a",
    "other": "#4a5578",
}

# (title, category slug, price in rupees, condition, description)
ITEMS = [
    ("Engineering Mathematics (Kreyszig, 10th ed.)", "books", "420", "good",
     "Clean copy with a few pencil notes in the margins."),
    ("Data Structures Using C", "books", "300", "like_new",
     "Used for one semester. No highlighting."),
    ("Physics for Engineers, Volume 1", "books", "250", "fair",
     "Worn cover, all pages intact."),
    ("Organic Chemistry Lab Manual", "books", "150", "good",
     "Complete with all experiment sheets."),
    ("Casio fx-991EX Scientific Calculator", "electronics", "850", "like_new",
     "Works perfectly. Comes with the original cover."),
    ("Dell Inspiron 15 Laptop (i5, 8 GB RAM)", "electronics", "28000", "good",
     "Battery lasts about 3 hours. Charger included."),
    ("Wireless Over-ear Headphones", "electronics", "1200", "good",
     "Great sound, small scratch on the left side."),
    ("Raspberry Pi 4 Starter Kit", "electronics", "3500", "like_new",
     "Board, case, power supply and 32 GB card."),
    ("White Lab Coat (Size M)", "lab-equipment", "250", "good",
     "Washed and ironed. Worn for one year."),
    ("Safety Goggles, Pack of 2", "lab-equipment", "120", "new",
     "Unopened pack."),
    ("Digital Multimeter", "lab-equipment", "600", "good",
     "Tested and working. Probes included."),
    ("Drawing Instrument Box", "stationery", "180", "like_new",
     "Compass, dividers and set squares, all present."),
    ("A3 Drafting Board with T-square", "stationery", "650", "good",
     "Ideal for engineering graphics."),
    ("Mechanical Pencil Set, 0.5 mm", "stationery", "90", "new",
     "Set of three with spare leads."),
    ("Spiral Notebooks, Pack of 6", "stationery", "200", "new",
     "Unused, ruled pages."),
    ("Foldable Study Lamp", "other", "450", "good",
     "Rechargeable, three brightness levels."),
    ("Graph Paper Bundle (200 sheets)", "stationery", "80", "new",
     "A4 size, 1 mm grid."),
    ("Hostel Bucket and Mug Set", "other", "150", "fair",
     "Sturdy plastic, minor scuffs."),
]


def _lighter(color, amount=0.12):
    red, green, blue = ImageColor.getrgb(color)
    return tuple(int(channel + (255 - channel) * amount) for channel in (red, green, blue))


def make_image(title, color):
    """A simple coloured square with the item's title, used as a demo photo."""
    size = 800
    image = Image.new("RGB", (size, size), color)
    draw = ImageDraw.Draw(image)
    draw.ellipse((480, -160, 960, 320), fill=_lighter(color))
    draw.ellipse((-200, 560, 260, 1020), fill=_lighter(color, 0.07))

    font = ImageFont.load_default(size=56)
    lines = textwrap.wrap(title, width=15)[:4]
    line_height = 72
    y = (size - line_height * len(lines)) / 2
    for line in lines:
        width = draw.textlength(line, font=font)
        draw.text(((size - width) / 2, y), line, font=font, fill="white")
        y += line_height

    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=85)
    return buffer.getvalue()


class Command(BaseCommand):
    help = "Creates demo sellers and listings (with generated photos) for development and screenshots."

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Delete the demo sellers and all their listings instead of creating data.",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            deleted, _ = User.objects.filter(email__startswith=DEMO_EMAIL_PREFIX).delete()
            self.stdout.write(self.style.SUCCESS(f"Removed demo data ({deleted} rows)."))
            return

        campuses = [Campus.objects.get_or_create(name=name)[0] for name in CAMPUSES]

        sellers = []
        for email, full_name, campus_index in SELLERS:
            user, created = User.objects.get_or_create(
                email=email, defaults={"is_email_verified": True}
            )
            if created:
                user.set_password(DEMO_PASSWORD)
                user.save(update_fields=["password"])
            profile = user.profile  # created by the post_save signal
            profile.full_name = full_name
            profile.campus = campuses[campus_index]
            profile.save()
            sellers.append(user)

        created_count = 0
        for index, (title, slug, price, condition, description) in enumerate(ITEMS):
            seller = sellers[index % len(sellers)]
            if Listing.objects.filter(seller=seller, title=title).exists():
                continue
            listing = Listing.objects.create(
                seller=seller,
                category=Category.objects.get(slug=slug),
                campus=seller.profile.campus,
                title=title,
                description=description,
                price=Decimal(price),
                condition=condition,
            )
            listing.image.save(
                f"{uuid.uuid4().hex}.jpg",
                ContentFile(make_image(title, CATEGORY_COLORS[slug])),
                save=True,
            )
            created_count += 1

        self.stdout.write(self.style.SUCCESS(f"Demo data ready: {created_count} new listings."))