# Local demo data

After creating the local PostgreSQL database and applying migrations, run:

```powershell
python manage.py seed_demo_data
```

The command is repeatable and uses stable category titles and product codes. It creates demo parent/child categories, products, product variants, customer accounts, account profiles, a staff admin, orders, order items, payments, one cart item, news, and tutorials.

## Local demo admin

- Login phone: `09129999999`
- Password: `DemoAdmin123!`

The client-side demo customer records use phones `09120000001` through `09120000008`. OTP login still follows the project's OTP flow; for local testing, the generated OTP is printed by the backend.

**Development only:** These are fake records and weak demo credentials. Never use them in production or expose a database seeded with these credentials publicly.

To remove only the demo records, delete them through the admin/API or reset your local development database. The command intentionally does not delete existing records.
