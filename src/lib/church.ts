export const CHURCH = {
  name: "The Summit Church",
  shortName: "Summit Church NJ",
  addressLine: "720 Summit Avenue",
  cityLine: "Hackensack, NJ 07601",
  address: "720 Summit Avenue, Hackensack, NJ 07601",
  phone: "201-343-0075",
  phoneHref: "tel:201-343-0075",
  email: "info@thesummitnj.org",
  adminEmail: "TheSummitchurchNJ@gmail.com",
  youthEmail: "SummitCoreYouthMinistry@gmail.com",
  sunday: "Sundays at 10:00 AM",
  communion: "Holy Communion on the first Sunday of every month",
  prayerMeeting: "Summit Prayer Meeting: first and third Friday of the month at 7:30 PM",
  bibleStudy: "Summit Bible Study: third Wednesday of the month at 7:00 PM",
  mission:
    "The Summit Church exists to build a community of people who demonstrate God's Life-changing love for others.",
  pillars: ["Restoring Hope", "Changing Lives", "Connecting People to Jesus Christ"],
  givingUrl: "https://pushpay.com/g/thesummitchurch",
  youtubeChannel: "https://www.youtube.com/@TheSummitChurchNJ",
  youtubeStreams: "https://www.youtube.com/@TheSummitChurchNJ/streams",
  youtubeVideos: "https://www.youtube.com/channel/UC317Gu6DvSZkVNgIrmgINzA/videos",
  facebook: "https://www.facebook.com/TheSummitNJ",
  instagram: "https://www.instagram.com/thesummitnj/",
  coreInstagram: "https://www.instagram.com/SummitCoreYouth/",
  fellowshipForm: "https://forms.gle/bJ6cCmFePv62ti1U6",
  lat: 40.9075346,
  lng: -74.0501217,
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=720+Summit+Avenue,+Hackensack,+NJ+07601",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=720+Summit+Avenue,+Hackensack,+NJ+07601",
};

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/ministries", label: "Ministries" },
  { href: "/events", label: "Events" },
  { href: "/media", label: "Media" },
  { href: "/prayer", label: "Prayer" },
  { href: "/serve", label: "Serve" },
  { href: "/giving", label: "Giving" },
] as const;
