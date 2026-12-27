from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("seasons", "0008_versus_choice"),
    ]

    operations = [
        migrations.AddField(
            model_name="participant",
            name="hidden_from_ranking",
            field=models.BooleanField(
                default=False,
                verbose_name="Reytingdan yashirish",
                help_text=(
                    "«Insonlar» reytingi va Versus juftliklaridan yashiradi. "
                    "Profil va musobaqa natijalari ochiq qoladi."
                ),
            ),
        ),
        migrations.AddField(
            model_name="participant",
            name="catalog_hidden_from_ranking",
            field=models.BooleanField(default=False, editable=False),
        ),
    ]
