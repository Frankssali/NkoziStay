# UMU Hostel Nkozi

UMU Hostel Nkozi is a browser-based accommodation directory and booking system for students and hostel owners near Uganda Martyrs University, Nkozi. Its interface is built with HTML and CSS, while JavaScript handles page behavior and communicates with Supabase. The application separates browsing, authentication, owner management, and student booking history into distinct pages, with shared helpers and database rules keeping their behavior consistent.

## Application flow

`config.js` creates the Supabase client from the project URL and public browser key. `auth.js` uses Supabase Auth to register and sign in users. Registration sends a name, phone number, and selected role as account metadata; a database trigger copies those details into `profiles`. After authentication, the profile role determines whether the user is sent to the owner portal or the student dashboard. Email confirmation, when enabled in Supabase, must be completed before sign-in.

`common.js` provides shared functions for retrieving the signed-in user's profile, updating the navigation bar, displaying alerts, escaping user-entered text, logging out, and uploading images. `index.html` and `home.js` retrieve hostel listings and their related photos, render cards, and filter the loaded results by location or gender policy. A student can submit a booking from a hostel card. The database creates it with a pending status, and a trigger reduces the hostel's available-room count; if no rooms remain, the booking is rejected.

`dashboard.html` and `dashboard.js` show a signed-in student only that student's bookings, including the hostel, room type, current status, and any message saved by the owner. `owner.html` and `owner.js` provide a role-restricted workspace for managing hostel listings, room counts, images, and bookings. Owners can confirm or cancel a booking and save a message that appears on the student's dashboard. Cancelling a booking returns its room to the available count.

## Data and access control

`sql/1_schema.sql` defines `profiles`, `hostels`, `hostel_images`, and `bookings`, their relationships, indexes, triggers, and table privileges. Row-level security policies restrict profile and booking details to their relevant users, and limit hostel changes and booking decisions to the assigned owner. Public visitors can browse hostel listings and photos. The `owner_message` field stores optional owner-to-student messages. `sql/2_seed_sample_data.sql` contains example hostel listings and photos; `sql/3_assign_unowned_hostels.sql` assigns currently unowned listings to the configured owner account.

`style.css` supplies the shared layout, responsive navigation, forms, hostel cards, status badges, dashboards, and photo gallery styling. The `images/` directory contains local sample photos used by the seed data.

## Search metadata

The public home page uses a descriptive title and a search snippet containing relevant phrases such as “nkozistay,” “student hostels in Nkozi,” and “Uganda Martyrs University.” Login and registration pages describe their purpose, while owner and student dashboards are marked `noindex` because they are account-specific. These metadata help search engines understand and present the public page, but search placement also depends on the site being publicly hosted, crawlable, and indexed; metadata alone cannot guarantee a result or ranking.
