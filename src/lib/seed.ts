import sermons from "../data/sermons.json";
import { sql, sqlOne } from "./db";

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
    "Pastor Duwain Robinson stepped into the role of Lead Pastor at Summit Church in September 2022, following the retirement of Pastor Bill and Evelyn Von Hussen. Additional founding history has not been published on the church website and can be added here by an administrator.",
  pastor_bio:
    "Pastor Duwain stepped into the role of Lead Pastor at Summit Church in September 2022, following the retirement of Pastor Bill and Evelyn Von Hussen. He has been married to his wife, Rhonda, for over 17 years, and together they are blessed with four children.\n\nHis life verse, 1 Corinthians 15:58, reflects his steadfast commitment to ministry: \"Therefore, my dear brothers and sisters, stand firm. Let nothing move you. Always give yourselves fully to the work of the Lord, because you know that your labor in the Lord is not in vain.\"\n\nBefore joining Summit Church, Pastor Duwain faithfully served in various capacities, including as an Executive Pastor, Executive Board Member, Men’s Ministry Leader, Minister, Sunday School Teacher, Usher, and even on the worship team at his previous church.\n\nIn addition to his pastoral duties, Pastor Duwain is bi-vocational, serving as a Partner at an investment firm in New York. He is currently pursuing a Master of Arts in Christian Leadership at Dallas Theological Seminary to deepen his ministry skills and knowledge.\n\nPastor Duwain is also an accomplished professional. He is a Certified Public Accountant (CPA), a Fellow of the Association of Chartered Certified Accountants (FCCA) (UK), and a Certified Global Management Accountant (CGMA). He holds a Master of Business Administration (MBA) from Edinburgh Business School, Heriot-Watt University, and an Honors Diploma in Business Administration from the University of Technology, Jamaica.\n\nIn his spare time, Pastor Duwain enjoys watching local NFL or NBA games as an avid sports fan. He is a passionate supporter of Arsenal FC and a proud superfan of the West Indies cricket team.",
  leadership_note:
    "The current church website publishes leadership information for Pastor Duwain and Rhonda Robinson. Additional staff and leadership names have not been published and can be added by an administrator.",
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
    "Prayer is a way of bringing our needs, thanks, and hopes before God and standing with one another. Share a request with the church. Submissions are kept private and are visible only to authorized administrators.",
  prayer_meeting:
    "The church calendar lists Summit Prayer Meeting at 7:30 PM. The homepage also notes prayer gatherings on the first and third Friday of the month at 7:30 PM. Check the calendar for the next published date.",
  giving_intro:
    "\"Bring the whole tithe into the storehouse, that there may be food in my house. Test me in this,\" says the Lord Almighty, \"and see if I will not throw open the floodgates of heaven and pour out so much blessing that there will not be room enough to store it.\" — Malachi 3:10 NIV",
  giving_body:
    "Online giving is handled by the church's existing Pushpay page. This website does not collect card numbers or payment details.\n\nThe church website lists these benefits of giving online: taking a step of faith by deciding in advance to give faithfully; simplifying life so you do not have to remember a monthly gift or mail an offering while traveling; helping the church with record keeping; and focusing on worship rather than writing an envelope and check.",
  serve_intro:
    "The Summit Church invites people to serve the congregation and the community. Confirmed volunteer openings are published here by church administrators. If no openings are listed, use the interest form and the church office will follow up.",
  year_intro:
    "A Year in Review is a visual archive of church memories. Photographs are added by administrators. Until authentic photos are uploaded, this gallery shows replaceable placeholders rather than invented memories.",
  media_note:
    "Latest messages are published on the church YouTube channel. The audio archive below is migrated from sermons published on thesummitnj.org. The previous site lists 343 sermons; the most recent audio messages available on the public sermons page are included here, and administrators can add the rest.",
  footer_mission:
    "The Summit Church exists to build a community of people who demonstrate God's Life-changing love for others.",
};

const MINISTRIES = [
  {
    slug: "summit-kids",
    name: "Summit Kids",
    summary:
      "Summit Kids is the Sunday morning kids program that runs at the same time as the worship service.",
    body: "Summit Kids Nursery is a loving and peaceful environment designed to care for and nurture children from birth through toddlers. Parents are encouraged to bring a labeled diaper bag, bottle or sippy cup, and a change of clothes. A nursing mother's room in the children's wing is open during the entire service.\n\nSummit Kids Preschool/Kindergarten is designed for young children ages 3-6. Each weekend, kids experience age-appropriate Bible teaching in a fun, loving environment.\n\nSummit Kids Elementary meets Sunday morning. The children's ministry page describes this group as first grade through sixth grade and split into small groups for the lesson. The services page describes Sunday kids programs as available for children up to fifth grade. Administrators can confirm the current grade range.\n\nWhen you arrive, register children at the kids registration station by the information booth at the main entrance. After registration, a parent receives a registration card and the child receives a sticker with an identification number. Please make staff aware of any allergies or specific directions.",
    meeting_info:
      "Sunday mornings during the 10:00 AM worship service. The services page says children may be checked in by a parent 15 minutes before the 10:00 AM service.",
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
    body: "We know that life can be crazy sometimes. Through the busyness, everyone is looking for that elusive eighth day during the week. God even models a time to rest. This is what Life Groups are. Get connected and take a rest.\n\nEach Life Group season offers different topics. Life Groups are where you can ask questions, share experience, and learn from each other as you journey through life.\n\nThe current church Life Groups page still describes a past March-through-April season and does not list current meeting places. Current season details can be added by an administrator.",
    meeting_info:
      "Current meeting times and locations are not listed on the church website. An administrator can add verified details.",
    contact_info: "Church office: 201-343-0075 or info@thesummitnj.org",
    image_url: "/images/church-picnic.jpg",
    connect_url: "/serve",
    connect_label: "Get Connected",
    sort_order: 3,
  },
  {
    slug: "womens-fellowship",
    name: "Women's Fellowship",
    summary:
      "Our women gather in fellowship and have an amazing time with one another.",
    body: "Women's Fellowship gatherings are published on the church homepage and calendar. The next listed gathering on the church website, as of December 27, 2026, was Saturday, January 9, 2027 at 10:00 AM.\n\nIf you are not involved yet, or want to join the women's group chat, the church homepage points visitors to its connection form.",
    meeting_info:
      "Published gatherings include Saturday, January 9, 2027 at 10:00 AM and Saturday, February 13, 2027 at 10:00 AM. Check the calendar for later dates.",
    contact_info: "Connection form from the church homepage, or the church office at 201-343-0075.",
    image_url: "/images/church-picnic.jpg",
    connect_url: "https://forms.gle/bJ6cCmFePv62ti1U6",
    connect_label: "Get Connected",
    sort_order: 4,
  },
  {
    slug: "mens-fellowship",
    name: "Men's Fellowship",
    summary:
      "Our men gather for a time of fellowship. The church homepage says the men gather every third Saturday of the month.",
    body: "Men's Fellowship gatherings are published on the church homepage and calendar as Men's Meeting and Breakfast. The next listed gathering on the church website, as of December 27, 2026, was Saturday, January 16, 2027 at 10:00 AM.\n\nIf you are not involved yet, or want to join the men's group chat, the church homepage points visitors to its connection form.",
    meeting_info:
      "Published gatherings include Saturday, January 16, 2027, 10:00 AM-12:00 PM, and Saturday, February 20, 2027, 10:00 AM-12:00 PM, at 720 Summit Avenue, Hackensack, NJ 07601.",
    contact_info: "Connection form from the church homepage, or the church office at 201-343-0075.",
    image_url: "/images/church-gathering.jpg",
    connect_url: "https://forms.gle/bJ6cCmFePv62ti1U6",
    connect_label: "Get Connected",
    sort_order: 5,
  },
];

const EVENTS: Array<{
  title: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
}> = [
  {
    title: "New Year's Eve Service!",
    description: "Published on the Summit Church calendar. No additional description was listed.",
    location: "720 Summit Ave, Hackensack, NJ 07601",
    starts_at: "2027-01-01T03:00:00.000Z",
    ends_at: "2027-01-01T05:30:00.000Z",
    all_day: false,
  },
  {
    title: "Prayer Meeting",
    description: "Published on the Summit Church calendar.",
    location: "720 Summit Ave, Hackensack, NJ 07601",
    starts_at: "2027-01-02T00:30:00.000Z",
    ends_at: "2027-01-02T02:00:00.000Z",
    all_day: false,
  },
  {
    title: "Women's Meeting",
    description:
      "Our women gather in fellowship and have an amazing time with one another. Not involved but want to be? Use the church connection form to get connected.",
    location: "",
    starts_at: "2027-01-09T15:00:00.000Z",
    ends_at: "2027-01-09T17:00:00.000Z",
    all_day: false,
  },
  {
    title: "Men's Meeting and Breakfast",
    description:
      "Our men gather for a time of fellowship. Not involved but want to be? Use the church connection form to get connected.",
    location: "720 Summit Ave, Hackensack, NJ 07601",
    starts_at: "2027-01-16T15:00:00.000Z",
    ends_at: "2027-01-16T17:00:00.000Z",
    all_day: false,
  },
  {
    title: "\"Wisdom Wednesday\" Bible Study",
    description:
      "Join us for Wisdom Wednesday Bible Study. The January series published on the church homepage is Exploring the Power of Prayer. Come ready to be inspired, challenged, and uplifted.",
    location: "In person",
    starts_at: "2027-01-21T00:00:00.000Z",
    ends_at: "2027-01-21T01:30:00.000Z",
    all_day: false,
  },
  {
    title: "\"Wisdom Wednesday\" Bible Study-Online",
    description:
      "Join us for Wisdom Wednesday Bible Study via Zoom. The January series published on the church homepage is Exploring the Power of Prayer. A Zoom link was not published on the church website and can be added by an administrator.",
    location: "Online via Zoom",
    starts_at: "2027-01-28T00:00:00.000Z",
    ends_at: "2027-01-28T02:00:00.000Z",
    all_day: false,
  },
  {
    title: "Prayer Meeting",
    description: "Published on the Summit Church calendar.",
    location: "720 Summit Ave, Hackensack, NJ 07601",
    starts_at: "2027-02-06T00:30:00.000Z",
    ends_at: "2027-02-06T02:00:00.000Z",
    all_day: false,
  },
  {
    title: "Women's Meeting",
    description: "Published on the Summit Church calendar.",
    location: "",
    starts_at: "2027-02-13T15:00:00.000Z",
    ends_at: "2027-02-13T17:00:00.000Z",
    all_day: false,
  },
  {
    title: "\"Wisdom Wednesday\" Bible Study",
    description: "Published on the Summit Church calendar.",
    location: "",
    starts_at: "2027-02-18T00:00:00.000Z",
    ends_at: "2027-02-18T01:30:00.000Z",
    all_day: false,
  },
  {
    title: "Men's Meeting and Breakfast",
    description: "Published on the Summit Church calendar.",
    location: "720 Summit Ave, Hackensack, NJ 07601",
    starts_at: "2027-02-20T15:00:00.000Z",
    ends_at: "2027-02-20T17:00:00.000Z",
    all_day: false,
  },
  {
    title: "\"Wisdom Wednesday\" Bible Study-Online",
    description: "Published on the Summit Church calendar. A Zoom link was not listed.",
    location: "Online",
    starts_at: "2027-02-25T00:00:00.000Z",
    ends_at: "2027-02-25T02:00:00.000Z",
    all_day: false,
  },
  {
    title: "Prayer Meeting",
    description: "Published on the Summit Church calendar for December 2026.",
    location: "720 Summit Ave, Hackensack, NJ 07601",
    starts_at: "2026-12-05T00:30:00.000Z",
    ends_at: "2026-12-05T02:00:00.000Z",
    all_day: false,
  },
  {
    title: "Christmas Production",
    description:
      "Published on the Summit Church calendar as a multiday event on December 11 and 12, 2026. Start and end times were not listed.",
    location: "",
    starts_at: "2026-12-11T05:00:00.000Z",
    ends_at: "2026-12-12T05:00:00.000Z",
    all_day: true,
  },
  {
    title: "Christmas Production",
    description:
      "Published on the Summit Church calendar as a multiday event on December 11 and 12, 2026. Start and end times were not listed.",
    location: "",
    starts_at: "2026-12-12T05:00:00.000Z",
    ends_at: "2026-12-13T05:00:00.000Z",
    all_day: true,
  },
  {
    title: "Men's Meeting and Breakfast",
    description: "Published on the Summit Church calendar for December 2026.",
    location: "720 Summit Ave, Hackensack, NJ 07601",
    starts_at: "2026-12-19T15:00:00.000Z",
    ends_at: "2026-12-19T17:00:00.000Z",
    all_day: false,
  },
];

const VIDEOS = [
  { id: "BRLYAvOmuqs", title: "Are You Living as a True Follower of Jesus" },
  { id: "18Wv16Y0yBI", title: "Transform Your Life Through Faith, Heart Change & Healing" },
  { id: "R9l4_xGXLFY", title: "Need Jesus's Help? Call on Him Today!" },
  { id: "K6jgKQ1EaD8", title: "Transform Your Heart: The Power of Faith" },
  { id: "Jj66V-XxRgY", title: "Unlock Your Breakthrough: Activate Your Faith Today!" },
  { id: "ZI-5IbABOfw", title: "Follow Jesus: Embrace True Transformation and Discipleship" },
  { id: "Q4p8em3xF3E", title: "Unlocking the Power of Specific Prayers: Ask and Receive" },
  { id: "dnf3huBfTzI", title: "Jesus Sees You: An Inspiring Call to Faith" },
  { id: "rj2wyYBcz1Y", title: "Revive Your Marriage: The Power of Intimacy" },
  { id: "Aa0y9m1WEWI", title: "Revive Your Marriage: Essential Steps for a Makeover" },
];

export async function seedContent(): Promise<void> {
  const seeded = await sqlOne<{ key: string }>(
    "select key from site_content where key = 'seed_version'",
  );
  if (seeded) return;

  for (const [key, value] of Object.entries(CONTENT)) {
    await sql(
      "insert into site_content (key, value) values ($1, $2) on conflict (key) do nothing",
      [key, value],
    );
  }

  for (const ministry of MINISTRIES) {
    await sql(
      `insert into ministries
        (slug, name, summary, body, meeting_info, contact_info, image_url, connect_url, connect_label, sort_order, published)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true)
       on conflict (slug) do nothing`,
      [
        ministry.slug,
        ministry.name,
        ministry.summary,
        ministry.body,
        ministry.meeting_info,
        ministry.contact_info,
        ministry.image_url,
        ministry.connect_url,
        ministry.connect_label,
        ministry.sort_order,
      ],
    );
  }

  const eventCount = await sqlOne<{ count: string }>("select count(*)::text as count from events");
  if (Number(eventCount?.count ?? 0) === 0) {
    for (const event of EVENTS) {
      await sql(
        `insert into events (title, description, location, starts_at, ends_at, all_day, published)
         values ($1,$2,$3,$4,$5,$6,true)`,
        [
          event.title,
          event.description,
          event.location,
          event.starts_at,
          event.ends_at,
          event.all_day,
        ],
      );
    }
  }

  const galleryCount = await sqlOne<{ count: string }>(
    "select count(*)::text as count from galleries",
  );
  if (Number(galleryCount?.count ?? 0) === 0) {
    const gallery = await sqlOne<{ id: string }>(
      "insert into galleries (year, title, published, sort_order) values (2026, '2026 Year in Review', true, 1) returning id",
    );
    if (gallery) {
      for (let i = 0; i < 6; i += 1) {
        await sql(
          `insert into gallery_photos (gallery_id, image_url, caption, sort_order, placeholder)
           values ($1, '', $2, $3, true)`,
          [gallery.id, "Photograph placeholder. Upload a church photo in the CMS.", i + 1],
        );
      }
    }
    await sql(
      "insert into galleries (year, title, published, sort_order) values (2025, '2025 Year in Review', false, 2)",
    );
  }

  const mediaCount = await sqlOne<{ count: string }>(
    "select count(*)::text as count from media_items",
  );
  if (Number(mediaCount?.count ?? 0) === 0) {
    let order = 0;
    for (const video of VIDEOS) {
      order += 1;
      await sql(
        `insert into media_items (title, kind, speaker, series, youtube_id, external_url, description, published, sort_order)
         values ($1, 'video', '', '', $2, $3, $4, true, $5)`,
        [
          video.title,
          video.id,
          `https://www.youtube.com/watch?v=${video.id}`,
          "Published on The Summit Church YouTube channel. Speaker and publication date were not listed in the channel listing used for migration.",
          order,
        ],
      );
    }
    for (const sermon of sermons) {
      const [month, day, year] = sermon.date.split("/");
      const series = sermon.title.includes("Hearing God")
        ? "Hearing God"
        : sermon.title.startsWith("Hope")
          ? "Hope"
          : sermon.title.includes("In God We Trust")
            ? "In God We Trust"
            : sermon.title.includes("Redeeming")
              ? "Redeeming the Time"
              : sermon.title.includes("Who are You") || sermon.title.includes("Who Are You")
                ? "Who are You?"
                : "";
      await sql(
        `insert into media_items (title, kind, speaker, series, published_on, audio_url, external_url, published, sort_order)
         values ($1, 'audio', $2, $3, $4, $5, $6, true, $7)`,
        [
          sermon.title,
          sermon.speaker,
          series,
          `${year}-${month}-${day}`,
          sermon.audio,
          "https://www.thesummitnj.org/content.cfm?id=213",
          100,
        ],
      );
    }
  }

  await sql(
    "insert into site_content (key, value) values ('seed_version', '1') on conflict (key) do nothing",
  );
}
