# UMU Hostel Nkozi (HTML + CSS + JavaScript + Supabase)

Quick start (full details in UMU_Hostel_Project_Guide.pdf):

1. Supabase -> SQL Editor -> run `sql/1_schema.sql`, then `sql/2_seed_sample_data.sql`. If you already set up the project, rerun `sql/1_schema.sql` to apply schema and permission updates.
2. Supabase -> Authentication -> Providers -> Email -> turn OFF "Confirm email" for testing. If it stays ON, users must confirm their email before they can sign in.
3. Supabase -> Project Settings -> API -> copy the anon/public (publishable) key into `config.js`.
4. Open the folder with VS Code "Live Server" (or `python -m http.server 8000`) and open index.html.
5. Register an Owner account, then run `sql/3_assign_unowned_hostels.sql` if you want to assign unowned listings to the configured owner.

Students can view booking status and owner messages on `dashboard.html`. Owners can update a booking's status and send a message from `owner.html`. Rerun `sql/1_schema.sql` to add the `owner_message` column and its permissions to an existing project.

Files: index/register/login/owner/dashboard .html, style.css, config.js, common.js, auth.js, home.js, owner.js, dashboard.js, sql/, images/
