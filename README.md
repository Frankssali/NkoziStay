# UMU HOSTEL PORTAL NKOZI
This is a web-based platform desined to help Student of Uganda Martyrs University(UMU), find suitable and affordable accomodation around the University. The website connects students with hostel owners by providing information ab out  avaiolable hostels, roomtypes, prices, and accomodation facilities. It is aiming at making the process of finding and selecting accomodation easier, fastewr, and more convient. Students can also book hostel room in different hostels such as Katonga hostel, Kavuma Hostel, Byabeni Hostel, Bbosa Hostel amongothers.

## The problem being solved.
Students joining Uganda Martyres University often exprience difficulties finding suitable accommodation aroud the university.

Some of the major challenges include:
Limited Information , students may not have reliable information about hostel availability around the Universitryt.

Difficulty Finding Accommodation, students sometimes have to physically move from one hostel to another searching for available rooms.

Lack of price information, it can be difficult to compare hostel prices before vising the accommodation.

Time wastage , Moving around seaching for accommodation consumes students' time nd money.

Communication challenges, students may find it difficult to contact hostel owners and confirm room availability.

# Purpose and Uses of the Website
The website is designed to serve three main groups of users.
# Students can;
* Register and login to the website
* View available hostels around UMU
* View hostel photographs and accomodation facilities.
* Compare single and double room prices.
* View detailed information about selected hostels.
* Seach for suitable accommodation.
* Contact Hostel owner for further information.


# Hostel Owner
* Register and create accounts.
* Add their hostels to the platform.
* Upload hostel and room photographs
* Provide room descriptions and prices.
* Manage their hostel information
* Update room availability.

## Main Objectives
* To simplify the process of finding accommodation for UMUn students.
* To connect students with hostel owners.
* To provide crear information about hostel facilities and prices.
* To reduce the time and money spent searching for accommodation.
* To promote the use of technology in solving accommodation challenges.

## Main features
* Home page
* Student registration and login
* Hostel owner registration and Dashbord
* Hostel listing
* Single and Double room pricing
* Hostel details

## Expected benefits
* Make accommodation seaching easier for students
* Improve communication between students and hostel owner.
* Save student time and transportation costs in finding accommodation.
* Improve access to hostel information around UMU


## Technology used
* HTML, used tostructure the website.
*  CSS, Used to design and style the website 
* JavaScript, used to provide interactive functionality
* Supabase , used for backend services, database management and authetication.
* GitHub, Used for sourse code management and project collaboration.

## Challenges I faced while building the website and how I solved them
During the development of UMU Hostel website, I encountered several technical challenges. However, I used used research, consultations and available technical resouses to find solusions.

* I faced a difficult hosting the website online so that users could access it through the internet instead of only running it locally on my computer. I conducted reseach on different free website hosting platform and also engaged with people who know more than me.

* Some javaScript functions were difficult to understsnd and implement, particularly when dealing with complex code and interactive website features. I consulted AI tools and I also used YOUTUBE video. And also used engaged with some year threes who do Computer Sciences.

## Skills and knowledge Gained
* Through developing this website I gained practical experience in HTML structure, Javascript, user authetication and Database. I have improved more in Web development technology.

## What I can improve in this web Development project if given more time
* Including the google map showing the location of each Hostel
* Introducing a page where students can engage and find roomates
* Adding the inside University halls of residence into the web site
* Introducing a dashbord for University admin.

## Application flow

`config.js` creates the Supabase client from the project URL and public browser key. `auth.js` uses Supabase Auth to register and sign in users. Registration sends a name, phone number, and selected role as account metadata; a database trigger copies those details into `profiles`. After authentication, the profile role determines whether the user is sent to the owner portal or the student dashboard. Email confirmation, when enabled in Supabase, must be completed before sign-in.

`common.js` provides shared functions for retrieving the signed-in user's profile, updating the navigation bar, displaying alerts, escaping user-entered text, logging out, and uploading images. `index.html` and `home.js` retrieve hostel listings and their related photos, render cards, and filter the loaded results by location or gender policy. A student can submit a booking from a hostel card. The database creates it with a pending status, and a trigger reduces the hostel's available-room count; if no rooms remain, the booking is rejected.

`dashboard.html` and `dashboard.js` show a signed-in student only that student's bookings, including the hostel, room type, current status, and any message saved by the owner. `owner.html` and `owner.js` provide a role-restricted workspace for managing hostel listings, room counts, images, and bookings. Owners can confirm or cancel a booking and save a message that appears on the student's dashboard. Cancelling a booking returns its room to the available count.

## Data and access control

`sql/1_schema.sql` defines `profiles`, `hostels`, `hostel_images`, and `bookings`, their relationships, indexes, triggers, and table privileges. Row-level security policies restrict profile and booking details to their relevant users, and limit hostel changes and booking decisions to the assigned owner. Public visitors can browse hostel listings and photos. The `owner_message` field stores optional owner-to-student messages. `sql/2_seed_sample_data.sql` contains example hostel listings and photos; `sql/3_assign_unowned_hostels.sql` assigns currently unowned listings to the configured owner account.

`style.css` supplies the shared layout, responsive navigation, forms, hostel cards, status badges, dashboards, and photo gallery styling. The `images/` directory contains local sample photos used by the seed data.

## Search metadata

The public home page uses a descriptive title and a search snippet containing relevant phrases such as “nkozistay,” “student hostels in Nkozi,” and “Uganda Martyrs University.” Login and registration pages describe their purpose, while owner and student dashboards are marked `noindex` because they are account-specific. These metadata help search engines understand and present the public page, but search placement also depends on the site being publicly hosted, crawlable, and indexed; metadata alone cannot guarantee a result or ranking.
