import sermons from "../data/sermons.json";
import videos from "../data/videos.json";
import { CHURCH } from "./church";
import { sql, sqlOne } from "./db";
import { IMAGE_SLOTS } from "./fields";

const CONTENT: Record<string, string> = {
  hero_headline: "A place to grow. A community to belong. A faith to live.",
  hero_welcome:
    "The warmest of welcomes to you. We hope that you'll find a chance to visit us and experience the transformational power of knowing Jesus.",
  welcome_title: "Welcome to The Summit Church",
  welcome_body:
    "Join us for Sunday morning worship at 10:00 AM. The Summit Church exists to build a community of people who demonstrate God's Life-changing love for others. Our desire is to restore hope, change lives, and connect people to Jesus Christ.",
  about_intro:
    "The Summit Church is a congregation in Hackensack, New Jersey. Sunday worship begins at 10:00 AM with a live band, a practical message from Scripture, and space for people of every background.",
  mission:
    "The Summit Church exists to build a community of people who demonstrate God's Life-changing love for others.",
  vision:
    "Pastor Duwain’s vision for Summit Church is to cultivate a vibrant community of believers in Jesus Christ, committed to Restoring Hope, Changing Lives, and Connecting People to Christ through the practical application of God’s Word.",
  history:
    "Pastor Duwain Robinson stepped into the role of Lead Pastor at Summit Church in September 2022, following the retirement of Pastor Bill and Evelyn Von Hussen.",
  pastor_bio:
    "Pastor Duwain stepped into the role of Lead Pastor at Summit Church in September 2022, following the retirement of Pastor Bill and Evelyn Von Hussen. He has been married to his wife, Rhonda, for over 17 years, and together they are blessed with four children.\n\nHis life verse, 1 Corinthians 15:58, reflects his steadfast commitment to ministry: \"Therefore, my dear brothers and sisters, stand firm. Let nothing move you. Always give yourselves fully to the work of the Lord, because you know that your labor in the Lord is not in vain.\"\n\nBefore joining Summit Church, Pastor Duwain faithfully served in various capacities, including as an Executive Pastor, Executive Board Member, Men’s Ministry Leader, Minister, Sunday School Teacher, Usher, and even on the worship team at his previous church.\n\nIn addition to his pastoral duties, Pastor Duwain is bi-vocational, serving as a Partner at an investment firm in New York. He is currently pursuing a Master of Arts in Christian Leadership at Dallas Theological Seminary to deepen his ministry skills and knowledge.\n\nPastor Duwain is also an accomplished professional. He is a Certified Public Accountant (CPA), a Fellow of the Association of Chartered Certified Accountants (FCCA) (UK), and a Certified Global Management Accountant (CGMA). He holds a Master of Business Administration (MBA) from Edinburgh Business School, Heriot-Watt University, and an Honors Diploma in Business Administration from the University of Technology, Jamaica.\n\nIn his spare time, Pastor Duwain enjoys watching local NFL or NBA games as an avid sports fan. He is a passionate supporter of Arsenal FC and a proud superfan of the West Indies cricket team.",
  leadership: "",
  visit_expect:
    "All worship experiences at The Summit Church are comprised of two primary elements: inspiring worship and a practical message. From the moment you walk in the door, until the moment you leave, we are committed to making your time with us a creative, compelling, and challenging presentation of God's Truth.\n\nThe worship experience kicks off with a live band at 10:00 AM and usually lasts around 30 minutes. The music is modern and full of life and energy. Words to the songs are projected on widescreens.\n\nOur Pastor will give the sermon, usually around 30 to 45 minutes, presenting the Bible in a way that is relevant to today's culture.\n\nAt some point in the service, everyone is given an opportunity to give. First-time guests are not expected to give.\n\nSundays at The Summit are made up of all different types of people. It doesn't matter if you have never read the Bible or have never gone to church. Guests are encouraged to fill out a visitor card and drop it off at the Information Table in the foyer.\n\nSummit Kids programs run during the adult worship service. On the first Sunday of every month, the church celebrates communion.\n\nSunday mornings end with fellowship in the Gathering Area, with free coffee and refreshments.",
  beliefs: `We believe in the plenary-verbal inspiration of the accepted canon of the Scriptures as originally given and that they are infallibly and uniquely authoritative and free from error of any sort in all matters with which they deal, including scientific and historical as well as moral and theological (II Timothy 3:16; 1 Corinthians 2:13).

We believe in the Eternal Godhead who has revealed Himself as One God existing in THREE persons: Father, Son and Holy Spirit; distinguishable but indivisible (Matthew 28:19; II Corinthians 13:14).

We believe in the full historical authenticity and clarity of the Biblical record of primeval history, including the literal existence of Adam and Eve as the progenitors of all people, the literal fall and resultant divine curse on the creation, the world cataclysmic flood, and the origin of nations and languages at the tower of Babel (Genesis 1-11).

We believe in the creation, test and fall of man as recorded in Genesis; his total spiritual depravity and sinfulness and inability to attain righteousness (Romans 3:10-18; 5:12,18).

We believe in the Lord Jesus Christ, the Savior of men, conceived of the Holy Spirit, born of the Virgin Mary, completely God and completely man (Luke 1:26-35; John 1:18; Isaiah 7:14; 9:6).

We believe Christ died for our sins, was buried and rose again the third day, and personally appeared to His disciples after resurrection (I Corinthians 15:1-4; Acts 1:3; Romans 4:25).

We believe in the bodily ascension of Jesus to heaven, His exaltation and personal, literal and bodily coming again the second time for the Church (John 14:2,3; I Thessalonians 4:13-18).

We believe in the salvation of sinners by grace, through repentance and faith in the perfect and sufficient work of the cross of Christ by which we obtain remission of sins through His shed blood (Ephesians 2:8-9; Colossians 1:13-14; Hebrews 9:12; Romans 5:11).

We believe in the necessity of water baptism by immersion in the name of the Father, Son and the Holy Spirit, as taught by the Lord Jesus Christ, in order to fulfill the command of Christ (Matthew 28:19; Acts 2:34-39; 19:1-6).

We believe in the baptism of the Holy Spirit, with the initial evidence of speaking in tongues, as an experience subsequent to salvation (Acts 2:1-4; 2:37-38; 8:14-17; 10:44-46; 19:6; Galatians 3:14-15).

We believe in the operation of the gifts of the Spirit as enumerated in I Corinthians 12-14 and Romans 12, and as manifested in the Early Church (I Corinthians 12-14; Romans 12:6-8).

We believe in the Spirit-filled life, a life of separation from the world and a lifestyle of perfecting holiness in the fear of God as an expression of Christian faith (Ephesians 5:18; II Corinthians 6:14; 7:1).

We believe in Divine healing, the healing of the body by Divine Power, as practiced in the Early Church (Acts 4:30; Romans 8:11; I Corinthians 12:9; James 5:14).

We believe in the Table of the Lord, commonly called Communion or the Lord’s Supper and that it provides life, health and strength for believers (I Corinthians 11:23-30).

We believe in a literal heaven and hell; in eternal life for believers (John 5:24; 3:16) and eternal punishment for unbelievers (Mark 9:43-48; II Thessalonians 1:9; Revelation 20:10-15).

We believe in the reality of Satan and demonic powers and in the ultimate eternal judgment of the devil and his angels (Matthew 25:41; Revelation 20:10-15).`,
  prayer_intro:
    "Prayer is a way of bringing our needs, thanks, and hopes before God and standing with one another. Share a request with us below. Your request is kept private with our church team.",
  prayer_meeting:
    "Summit Prayer Meeting: first and third Friday of the month at 7:30 PM. See the calendar for upcoming dates.",
  giving_intro:
    "\"Bring the whole tithe into the storehouse, that there may be food in my house. Test me in this,\" says the Lord Almighty, \"and see if I will not throw open the floodgates of heaven and pour out so much blessing that there will not be room enough to store it.\" — Malachi 3:10 NIV",
  giving_body:
    "Four benefits to giving online:\n\n1. You are taking a step of faith. When you sign up to give online you are deciding in advance to faithfully give. God always blesses that kind of faith!\n\n2. You will simplify your life. You won't have to remember whether you gave this month or need to send in an offering by mail when you're on a trip.\n\n3. You will be helping the church. Every person who gives through automatic giving makes our record keeping much easier.\n\n4. You can focus on worship at church. Instead of having to get out a pen and write out an envelope and check, you can focus entirely on worship.",
  serve_intro:
    "Serving is one of the ways we show God's life-changing love for others. Tell us how you would like to serve.",
  serve_next_steps:
    "Share your interests using the form. Someone from the church will contact you to talk about where you can help.",
  year_intro: "Memories of our church family, gathered year by year.",
  media_intro: "Watch recent services and listen to messages from The Summit Church.",
  events_intro: "We're hosting a ton of exciting events this year. Check out our calendar to see what's happening next.",
  service_times:
    "Sunday Morning Worship Service: Sundays at 10:00 AM\nHoly Communion: first Sunday of every month\nSummit Prayer Meeting: first and third Friday of the month at 7:30 PM\nSummit Bible Study: third Wednesday of the month at 7:00 PM",
  footer_mission:
    "The Summit Church exists to build a community of people who demonstrate God's Life-changing love for others.",
};

const MINISTRIES = [
  {
    slug: "summit-kids",
    name: "Summit Kids",
    summary:
      "Summit Kids is the Sunday morning kids program that runs at the same time as the worship service.",
    body: "Summit Kids Nursery is a loving and peaceful environment designed to care for and nurture children from birth through toddlers. Parents are encouraged to bring a labeled diaper bag, bottle or sippy cup, and a change of clothes. A nursing mother's room in the children's wing is open during the entire service.\n\nSummit Kids Preschool/Kindergarten is designed for young children ages 3-6. Each weekend, kids experience age-appropriate Bible teaching in a fun, loving environment.\n\nSummit Kids Elementary meets each Sunday morning for children in first through sixth grade. This group is split into small groups for their lesson.\n\nWhen you arrive, register children at the kids registration station by the information booth at the main entrance. After registration, a parent receives a registration card and the child receives a sticker with an identification number. Please make staff aware of any allergies or specific directions.",
    meeting_info:
      "Sunday mornings during the 10:00 AM worship service. Children may be checked into their class by a parent 15 minutes before the service.",
    contact_info: "Church office: 201-343-0075 or info@thesummitnj.org",
    image_url: "/images/summit-kids.jpg",
    connect_url: "/visit",
    connect_label: "Plan a Visit",
    sort_order: 1,
  },
  {
    slug: "core-youth",
    name: "CORE Youth Ministry",
    summary:
      "CORE is the youth ministry at The Summit, serving students in 6th through 12th grades. Where Christ is the Center of it ALL.",
    body: "CORE shatters the stereotype that church is boring. Large group activities are created to celebrate life in a way that is fun for believers and welcoming to those who don't normally attend church. Students are encouraged to join a Small Group once a month, where they learn more about how to grow in a personal relationship with Jesus and study the Word of God.\n\nThe CORE Youth Ministry vision and purpose:\n- To model and instill basic fundamentals for living a Godly lifestyle.\n- To teach essential biblical principles.\n- To build an enduring relationship with God and others and have a great time doing it.",
    meeting_info: "Youth group meets Sunday mornings during the service.",
    contact_info:
      "TheSummitChurchNJ@gmail.com or SummitCoreYouthMinistry@gmail.com. Instagram: @SummitCoreYouth.",
    image_url: "/images/youth-group.jpg",
    connect_url: "mailto:SummitCoreYouthMinistry@gmail.com",
    connect_label: "Get Connected",
    sort_order: 2,
  },
  {
    slug: "life-groups",
    name: "Life Groups",
    summary:
      "Life Groups are a place to rest in good company, eat, study, and draw closer to God in a community of friends.",
    body: "We know that life can be crazy sometimes. Through the busyness, everyone is looking for that elusive eighth day during the week. God even models a time to rest. This is what Life Groups are. Get connected and take a rest.\n\nEach Life Group season offers different topics. Life Groups are where you can ask questions, share experience, and learn from each other as you journey through life.\n\nOur Life Groups:\n- Deep Dive: Going deeper into God's Word together\n- Shape: Discovering your purpose in the Word\n- Financial Wellness: Biblical stewardship\n- Rooted: For students & youth\n\nInformation about these sessions will be coming soon.",
    meeting_info:
      "",
    contact_info: "Church office: 201-343-0075 or info@thesummitnj.org",
    image_url: "/images/church-picnic.jpg",
    connect_url: "mailto:info@thesummitnj.org?subject=Life%20Groups",
    connect_label: "Get Connected",
    sort_order: 3,
  },
  {
    slug: "womens-fellowship",
    name: "Women's Fellowship",
    summary:
      "Our women gather in fellowship and have an amazing time with one another.",
    body: "Our women gather in fellowship and have an amazing time with one another!\n\nNot involved but want to be? Not in our group chat but want to be? Use the link below and we can get you connected and in our women's group chat!",
    meeting_info: "See the events calendar for upcoming Women's Meetings.",
    contact_info: "Church office: 201-343-0075 or info@thesummitnj.org",
    image_url: "/images/church-picnic.jpg",
    connect_url: CHURCH.womensFellowshipContact,
    connect_label: "Get Connected",
    sort_order: 4,
  },
  {
    slug: "mens-fellowship",
    name: "Men's Fellowship",
    summary: "Our men gather for a time of fellowship every third Saturday of the month!",
    body: "Our men gather for a time of fellowship every third Saturday of the month!\n\nNot involved but want to be? Not in our group chat but want to be? Use the link below and we can get you connected in our men's group chat!",
    meeting_info: "Third Saturday of the month at 10:00 AM, 720 Summit Avenue, Hackensack, NJ 07601.",
    contact_info: "Church office: 201-343-0075 or info@thesummitnj.org",
    image_url: "/images/church-gathering.jpg",
    connect_url: CHURCH.mensFellowshipForm,
    connect_label: "Get Connected",
    sort_order: 5,
  },
];

const NOTES: [string, string, string][] = [
  [
    "pastor_bill_reference",
    "Retired pastor named on the old Services page",
    "The old Services page says “Pastor Bill presents the Bible in a way that is relevant to today's culture.” Pastor Bill retired in 2022, so the new What to Expect text says “Our Pastor” instead. Review this under Page Content → Plan Your Visit.",
  ],
  [
    "history",
    "Church history is incomplete",
    "The old website does not publish a founding date or earlier history. Add it under Page Content → About Us.",
  ],
  [
    "leadership",
    "Leadership and staff list",
    "Only Pastor Duwain and Rhonda Robinson are listed on the old website. Add other leaders under Page Content → About Us. The section stays hidden until names are added.",
  ],
  [
    "prayer_schedule",
    "Prayer meeting schedule conflict",
    "The old homepage says Summit Prayer Meeting is on the first and third Friday, but the old calendar lists only the first Friday. The service times and Prayer page follow the homepage; the calendar follows the old calendar. Please confirm which is correct.",
  ],
  [
    "summit_kids_grades",
    "Summit Kids grade range conflict",
    "The old Children page says Summit Kids Elementary is first through sixth grade, while the old Services page says kids programs are for children up to fifth grade. The new site uses first through sixth grade.",
  ],
  [
    "life_groups",
    "Life Groups schedule",
    "The four Life Groups are listed, but session times and places are not yet available. Add them under Ministries → Life Groups and update the coming soon note.",
  ],
  [
    "womens_fellowship",
    "Women's Fellowship schedule",
    "The old website lists January 9 and February 13, 2027 meetings but does not state a regular schedule. The calendar repeats it on the second Saturday of each month. Add a confirmed schedule under Ministries if appropriate. The old website's Women's Fellowship button opened the Men's Fellowship form, so the new site sends visitors to email the church office. Replace that link under Ministries and Events if a women's form exists.",
  ],
  [
    "online_wisdom_wednesday",
    "Online Wisdom Wednesday Zoom link",
    "The old website lists an online Wisdom Wednesday Bible Study via Zoom but does not publish the link. Add it to the event's registration link if it should be public.",
  ],
  [
    "recurring_events",
    "Recurring events",
    "Prayer Meeting, Women's Meeting, Men's Meeting and Breakfast, and both Wisdom Wednesday studies repeat monthly based on the pattern on the old calendar. The December 2026 calendar omitted the Women's Meeting and Bible Study. Use Events to cancel a single date or set an end date.",
  ],
  [
    "event_descriptions",
    "Events without descriptions",
    "The old calendar had no descriptions for New Year's Eve Service, Prayer Meeting, or Christmas Production, and no times for Christmas Production. Add details under Events.",
  ],
  [
    "year_in_review",
    "Year in Review photos",
    "Seven 2026 photographs are in the Year in Review gallery. The Belize, Christmas Productions, and Tuscarora frames are still waiting for photographs. Upload those under Year in Review, then remove any remaining empty slots.",
  ],
  [
    "image_slots",
    "Empty image slots",
    "The Serve page and the default event and audio sermon images still use branded placeholders. Replace them under Images.",
  ],
  [
    "serve_opportunities",
    "Serve opportunities",
    "The old website does not list specific volunteer roles. Add confirmed opportunities under Serve.",
  ],
  [
    "media_archive",
    "Sermon archive migration",
    "342 audio sermons and 2 meeting recordings (2012–2021) were migrated from the old website's public sermon feed. The old page counts 343 sermons (259 by Pastor Bill von Husen), but the feed lists 342 (258 by him) and the remaining entry could not be found. Audio files stream from FaithConnector's storage, which hosts the old website. Export them before that account is closed (see README). Five sermons had no speaker listed. Two April 2019 entries share one audio file on the old site.",
  ],
  [
    "youtube_speakers",
    "YouTube speakers",
    "Publication dates come from each video's YouTube page. Speakers are filled only where the video title or description names one.",
  ],
  [
    "tithing_challenge",
    "90 Day Tithing Challenge not migrated",
    "The old 90 Day Tithing Challenge page names the former pastor and references another church, so it was left out.",
  ],
];

const EVENTS: {
  title: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string;
  all_day?: boolean;
  recurrence?: string;
  registration_url?: string;
}[] = [
  { title: "Christmas Production", description: "", location: "", starts_at: "2026-12-11T05:00:00.000Z", ends_at: "2026-12-12T05:00:00.000Z", all_day: true },
  { title: "Christmas Production", description: "", location: "", starts_at: "2026-12-12T05:00:00.000Z", ends_at: "2026-12-13T05:00:00.000Z", all_day: true },
  { title: "New Year's Eve Service!", description: "", location: CHURCH.address, starts_at: "2027-01-01T03:00:00.000Z", ends_at: "2027-01-01T05:30:00.000Z" },
  { title: "Prayer Meeting", description: "", location: CHURCH.address, starts_at: "2026-12-05T00:30:00.000Z", ends_at: "2026-12-05T02:00:00.000Z", recurrence: "monthly_weekday" },
  {
    title: "Women's Meeting",
    description: "Our women gather in fellowship and have an amazing time with one another! Not involved but want to be? Use the link below and we can get you connected.",
    location: "",
    starts_at: "2027-01-09T15:00:00.000Z",
    ends_at: "2027-01-09T17:00:00.000Z",
    recurrence: "monthly_weekday",
    registration_url: CHURCH.womensFellowshipContact,
  },
  {
    title: "Men's Meeting and Breakfast",
    description: "Our men gather for a time of fellowship every third Saturday of the month! Not involved but want to be? Use the link below and we can get you connected.",
    location: CHURCH.address,
    starts_at: "2026-12-19T15:00:00.000Z",
    ends_at: "2026-12-19T17:00:00.000Z",
    recurrence: "monthly_weekday",
    registration_url: CHURCH.mensFellowshipForm,
  },
  {
    title: "\"Wisdom Wednesday\" Bible Study",
    description: "Join us for “Wisdom Wednesday” Bible Study, discovering wisdom, encouragement, and fresh insights from God’s Word. Come ready to be inspired, challenged, and uplifted.",
    location: "In person",
    starts_at: "2027-01-21T00:00:00.000Z",
    ends_at: "2027-01-21T01:30:00.000Z",
    recurrence: "monthly_weekday",
  },
  {
    title: "\"Wisdom Wednesday\" Bible Study-Online",
    description: "Join us for “Wisdom Wednesday” Bible Study via Zoom, discovering wisdom, encouragement, and fresh insights from God’s Word. Come ready to be inspired, challenged, and uplifted.",
    location: "Online via Zoom",
    starts_at: "2027-01-28T00:00:00.000Z",
    ends_at: "2027-01-28T02:00:00.000Z",
    recurrence: "monthly_weekday",
  },
];

const GALLERY_CAPTIONS = ["2026 Trip to Belize", "Christmas Productions", "Tuscarora"];

const GALLERY_PHOTOS_2026 = [
  { file: "01-group-outdoors-aug4.jpg", caption: "Together outdoors at night", alt: "Eight people standing together outdoors at night in front of a building with palm trees", taken_on: "2026-08-04" },
  { file: "02-worship-hands-raised-oct3.jpg", caption: "Worship at The Summit Church", alt: "Congregation members standing with raised hands during worship", taken_on: "2026-10-03" },
  { file: "03-worship-prayer-oct3.jpg", caption: "Prayer during worship", alt: "A man praying with clasped hands during worship", taken_on: "2026-10-03" },
  { file: "04-worship-congregation-oct3.jpg", caption: "The congregation in worship", alt: "Congregation members praying with hands raised during worship", taken_on: "2026-10-03" },
  { file: "05-group-indoors-nov22.jpg", caption: "Friends gathered indoors", alt: "Five people smiling together indoors", taken_on: "2026-11-22" },
  { file: "06-thirstmission-group-aug7.jpg", caption: "Group in matching shirts", alt: "A large group wearing matching turquoise shirts and backpacks", taken_on: "2026-08-07" },
  { file: "07-missions-group-aug7.jpg", caption: "Missions group on the steps", alt: "A large group in matching navy shirts standing on steps", taken_on: "2026-08-07" },
];

function cleanVideoTitle(title: string, speaker: string) {
  const parts = title.split("|").map((p) => p.trim()).filter(Boolean);
  const kept = parts.filter((p, i) => i === 0 || !(speaker && p.includes(speaker)) && !/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(p));
  return kept.join(" | ");
}

export async function seedContent(): Promise<void> {
  const seeded = await sqlOne<{ value: string }>("select value from site_content where key = 'seed_version'");
  if (seeded?.value === "2") return;

  const entries: [string, string][] = [
    ...Object.entries(CONTENT),
    ...IMAGE_SLOTS.flatMap((slot): [string, string][] => [
      [slot.key, slot.fallback],
      [`${slot.key}_alt`, slot.alt],
    ]),
  ];
  for (const [key, value] of entries) {
    await sql("insert into site_content (key, value) values ($1, $2) on conflict (key) do nothing", [key, value]);
  }
  for (const [key, title, body] of NOTES) {
    await sql("insert into admin_notes (key, title, body) values ($1, $2, $3) on conflict (key) do nothing", [key, title, body]);
  }

  if (!seeded) {
    for (const m of MINISTRIES) {
      await sql(
        `insert into ministries (slug, name, summary, body, meeting_info, contact_info, image_url, connect_url, connect_label, sort_order, published)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true) on conflict (slug) do nothing`,
        [m.slug, m.name, m.summary, m.body, m.meeting_info, m.contact_info, m.image_url, m.connect_url, m.connect_label, m.sort_order],
      );
    }
    for (const e of EVENTS) {
      await sql(
        `insert into events (title, description, location, starts_at, ends_at, all_day, recurrence, registration_url, published)
         values ($1,$2,$3,$4,$5,$6,$7,$8,true)`,
        [e.title, e.description, e.location, e.starts_at, e.ends_at, e.all_day ?? false, e.recurrence ?? "none", e.registration_url ?? ""],
      );
    }
    const gallery = await sqlOne<{ id: string }>(
      "insert into galleries (year, title, published, sort_order) values (2026, '2026 Year in Review', true, 1) returning id",
    );
    if (gallery) {
      for (let i = 1; i <= 6; i += 1) {
        await sql("insert into gallery_photos (gallery_id, image_url, caption, sort_order, placeholder) values ($1, '', $2, $3, true)", [gallery.id, GALLERY_CAPTIONS[i - 1] ?? "", i]);
      }
      for (const [i, p] of GALLERY_PHOTOS_2026.entries()) {
        await sql(
          "insert into gallery_photos (gallery_id, image_url, caption, alt_text, taken_on, sort_order, placeholder) values ($1, $2, $3, $4, $5, $6, false)",
          [gallery.id, `/images/2026/${p.file}`, p.caption, p.alt, p.taken_on, 7 + i],
        );
      }
    }
    await sql("insert into galleries (year, title, published, sort_order) values (2025, '2025 Year in Review', false, 2)");
  }

  const media = [
    ...videos.map((v) => ({
      source_id: `youtube:${v.id}`,
      title: cleanVideoTitle(v.title, v.speaker),
      kind: v.kind,
      speaker: v.speaker,
      series: "",
      published_on: v.date,
      youtube_id: v.id,
      audio_url: "",
      external_url: `https://www.youtube.com/watch?v=${v.id}`,
      thumbnail_url: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    })),
    ...sermons.map((s) => ({
      source_id: `faithconnector:${s.id}`,
      title: s.title,
      kind: s.category === "Meeting" ? "meeting" : "audio",
      speaker: s.speaker,
      series: s.series,
      published_on: s.date,
      youtube_id: "",
      audio_url: s.audio,
      external_url: s.audio,
      thumbnail_url: "",
    })),
  ];
  await sql(
    `insert into media_items (source_id, title, kind, speaker, series, published_on, youtube_id, audio_url, external_url, thumbnail_url, published)
     select source_id, title, kind, speaker, series, published_on, youtube_id, audio_url, external_url, thumbnail_url, true
     from jsonb_to_recordset($1::jsonb) as x(source_id text, title text, kind text, speaker text, series text, published_on date, youtube_id text, audio_url text, external_url text, thumbnail_url text)
     on conflict (source_id) do nothing`,
    [JSON.stringify(media)],
  );

  await sql(
    "insert into site_content (key, value) values ('seed_version', '2') on conflict (key) do update set value = '2', updated_at = now()",
  );
}
