import { tiers } from './catalog.mjs';

const nasa = 'https://www.nasa.gov/';
const history = nasa + 'wp-content/uploads/static/history/';
const alsj = history + 'alsj/a11/';
const source = {
  hub: ['NASA Apollo 11 mission hub', nasa + 'mission/apollo-11/'],
  overview: ['NASA mission overview', nasa + 'missions/apollo/apollo-11/apollo-11-mission-overview/'],
  history: ['NASA History index', history + 'apollo_11.html'],
  journal: ['Lunar Surface Journal', alsj + 'a11.html'],
  landing: ['Annotated landing transcript', alsj + 'a11.landing.html'],
  timeline: ['NASA event timeline', history + 'SP-4029/Apollo_11i_Timeline.htm'],
  summary: ['NASA statistical mission summary', history + 'SP-4029/Apollo_11a_Summary.htm'],
  chronology: ['NASA spacecraft chronology', history + 'SP-4029/Apollo_11c_Spacecraft_History.htm'],
  photos: ['NASA annotated image index', alsj + 'images11.html'],
  gallery: ['NASA History photo gallery', history + 'ap11ann/kippsphotos/apollo.html'],
  portrait: ['NASA image catalog record', 'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/a11_h_40_5903.html'],
  nara: ['US National Archives photo entry', 'https://www.archives.gov/research/still-pictures/highlights/apollo-11-mission-image'],
  smithsonian: ['Smithsonian collection database', 'https://airandspace.si.edu/collection-objects/command-module-apollo-11/nasm_A19700102000'],
  kit: ['NASA Technical Reports Server press kit', 'https://ntrs.nasa.gov/citations/19690022248'],
  report: ['NASA Technical Reports Server mission report', 'https://ntrs.nasa.gov/citations/19700008096'],
  reportPdf: ['NASA mission report PDF', 'https://ntrs.nasa.gov/api/citations/19700008096/downloads/19700008096.pdf'],
  operation: ['NASA post-launch operations report PDF', 'https://www.apollojournals.org/afj/ap11fj/pdf/a11-postlaunch-rep.pdf#page=1'],
  management: ['NASA Apollo program director history', nasa + 'history/50-years-ago-management-changes-at-nasa/'],
  plan: ['NASA flight plan index', alsj + 'a11-fltplan.html'],
  finalPlan: ['NASA final flight plan PDF', nasa + 'wp-content/uploads/static/apollo50th/pdf/a11final-fltpln.pdf'],
  science: ['NASA preliminary science report PDF', 'https://www.lpi.usra.edu/lunar/documents/NASA-SP-214.pdf'],
  crater: ['NASA lunar panorama index', alsj + 'a11_eva_thumbs.html'],
  terrain: ['NASA LROC terrain comparison', history + 'alsj/WOTM/WOTM-Terrain.html'],
  coordinates: ['LROC landmark coordinates PDF', 'https://lroc.im-ldi.com/data/support/downloads/2016_LROC_Coordinates_of_Human_Features.pdf'],
  traverse: ['LROC Apollo 11 traverse map', 'https://lroc.im-ldi.com/featured_sites/apollo-11/temporal-traverse'],
  lunarSite: ['NASA orbital landing-site image', 'https://science.nasa.gov/resource/apollo-11-landing-site/'],
  broadcast: ['NASA broadcast history', nasa + 'image-article/july-1969-man-landed-moon/'],
  archive: ['Internet Archive Wayback Machine', 'https://web.archive.org/'],
  archiveCapture: ['Wayback capture from September 20, 2021', 'https://web.archive.org/web/20210920044818/https://history.nasa.gov/apollo_11.html'],
  archiveGuide: ['Wayback Machine guide', 'https://help.archive.org/help/using-the-wayback-machine/'],
  iana: ['IANA reserved-domain guidance', 'https://www.iana.org/help/example-domains'],
  icann: ['ICANN Registration Data Lookup', 'https://lookup.icann.org/en'],
  rdap: ['Verisign .com registry result', 'https://rdap.verisign.com/com/v1/domain/example.com'],
  dig: ['Google Admin Toolbox Dig', 'https://toolbox.googleapps.com/apps/dig/'],
  dnsResponse: ['Google Public DNS raw A record response', 'https://dns.google/resolve?name=example.com&type=A'],
  rfc: ['IETF DNS specification', 'https://datatracker.ietf.org/doc/html/rfc1035'],
  ttl: ['IETF DNS specification, section 4.1.3', 'https://datatracker.ietf.org/doc/html/rfc1035#section-4.1.3'],
  reserved: ['IETF special-use domains specification', 'https://datatracker.ietf.org/doc/html/rfc6761'],
  ct: ['Public certificate log search for example.com', 'https://crt.sh/?q=example.com'],
  example: ['IANA example website and browser certificate', 'https://example.com/'],
  certRfc: ['IETF certificate specification, section 4.2.1.6', 'https://datatracker.ietf.org/doc/html/rfc5280#section-4.2.1.6'],
  exif: ['ExifTool official project', 'https://exiftool.org/'],
  lens: ['Google Lens reverse image search', 'https://images.google.com/'],
  docking: ['NASA photo record for the docking image', 'https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=6642&mission=AS11&roll=44'],
};

const pageSearch = {
  SP: [['overview','Apollo 11 Mission Overview'], ['overview','Apr 17, 2015'], ['hub','Flight Journal'], ['operation','1'], ['nara','5903_alt']],
  ID: [['overview','Command Module Pilot'], ['overview','Lunar Module Pilot'], ['overview','Backup Crew'], ['timeline','LMP on lunar surface'], ['portrait','reflection']],
  DN: [['reserved','registered in perpetuity'], ['rfc','a host address'], ['ttl','interval (in seconds)'], ['rfc','authoritative name server'], ['certRfc','Subject Alternative Name']],
  IM: [['gallery','salutes the U.S. Flag'], ['gallery','boot and footprint'], ['gallery','earthrise in b.g.'], ['portrait','Data Set ID (Photo)'], ['photos','bi03n087']],
  GE: [['overview','Lunar Location'], ['coordinates','Apollo 11 LM'], ['crater','Panorama Station 5'], ['crater','Panorama Station 5'], ['terrain','southwest rim']],
  AR: [['history','Apollo 11'], ['history','Voice Transcript'], ['chronology','corrected typo'], ['plan','Preliminary Option 1'], ['landing','2014']],
  PR: [['kit','Document ID'], ['report','Report Number'], ['smithsonian','Inventory Number'], ['smithsonian','Manufacturer'], ['smithsonian','Credit Line']],
  TL: [['timeline','Liftoff'], ['timeline','step taken'], ['timeline','step taken'], ['timeline','LM 120'], ['timeline','LMP on lunar surface']],
  DO: [['kit','Report Number'], ['report','Publication Date'], ['report','Report Number'], ['operation','1'], ['report','Document ID']],
  NE: [['overview','Recovery Ship'], ['overview','Launch Pad'], ['overview','Payload'], ['broadcast','first step'], ['science','Laser Ranging Retroreflector']],
};

const externalTool = {
  icann: ['Lookup input', 'example.com', 'Enter the domain in the lookup box. If the page does not show the record, open the Verisign registry result and look for ldhName. Use the IANA and IETF sources to verify the reservation.'],
  ct: ['Certificate search', 'example.com', 'The link runs this public search. Open an entry and look for the certificate’s DNS names. If unavailable, use the browser certificate or IETF reference below.'],
  example: ['Browser site information', 'Certificate', 'In Chrome or Edge, open the site controls at the left of the address bar. Open the secure connection details, then the certificate viewer. In Details, look for the extension listing DNS names. Use the IETF source if your browser does not show a certificate viewer.'],
  archive: ['Original URL to paste', 'https://history.nasa.gov/apollo_11.html', 'Paste the original URL in Wayback and press Enter. Select 2021, then September 20 and a capture time, or open the dated capture link below. If the replay fails to load, use the live NASA History index and note that you could not compare the capture.'],
  traverse: ['Page heading', 'Apollo 11: Temporal Traverse', 'This map opens at the Apollo 11 site. Below the map, read the site description or use View to switch to Simple Traverse. If the map is blank, use the coordinates, panorama, or terrain source linked for this case.'],
  lens: ['Image URL', 'https://eol.jsc.nasa.gov/DatabaseImages/ISD/lowres/AS11/AS11-44-6642.JPG', 'On Google Images, select the camera icon, paste the URL into Paste image link, and select Search. If the URL fails, save the JPEG and upload it instead. Verify the result using the NASA photo record.'],
  exif: ['PowerShell command', 'exiftool -a -G1 ".\\apollo-photo.jpg"', 'In the NASA photo record, open High resolution jpg file and save the image as apollo-photo.jpg. With ExifTool installed, open PowerShell in that folder and run the command. You can also right-click the file in Windows Explorer and choose Properties, then Details.'],
};

function toolsFor(prefix, index, keys) {
  const [page, term] = pageSearch[prefix][index];
  const [label, url] = source[page];
  const tools = [page === 'operation' ? {
    label: 'PDF viewer · ' + label, url, inputLabel: 'PDF page number', input: term,
    instruction: 'Open the report and set the page box in the PDF toolbar to 1. Read the cover visually. The scan may misread names or headings in Find.',
  } : {
    label: 'Browser Find · ' + label, url, inputLabel: 'Search text', input: term,
    instruction: 'Open this source, press Ctrl+F (Cmd+F on Mac), paste the search text, and press Enter. Read the nearby heading, row, or caption indicated in the steps.',
  }];
  if (prefix === 'SP' && index === 0) {
    tools.unshift({
      label: 'Google Search', url: 'https://www.google.com/', inputLabel: 'Search query',
      input: 'site:nasa.gov "Apollo 11 Mission Overview"',
      instruction: 'Paste the query in Google and press Enter. Open the NASA result and inspect its address bar.',
    });
  }
  for (const key of keys) {
    if (key === 'dig') {
      const recordTypes = [null, 'A and AAAA', 'A', 'NS and A'][index];
      tools.unshift({
        label: source.dig[0], url: source.dig[1], inputLabel: 'Name input', input: 'example.com',
        instruction: 'Type or paste the domain in the Name box. Select ' + recordTypes + ' as shown for this case and inspect the returned records. If comparing two types, select each one separately.',
      });
    } else if (Object.hasOwn(externalTool, key)) {
      const [inputLabel, input, instruction] = externalTool[key];
      tools.push({label: source[key][0], url: source[key][1], inputLabel, input, instruction});
    }
  }
  return tools;
}

const groups = [
  ['Search & provenance', 'SP', [
    ['Mission page authority', 'Find NASA’s Apollo 11 article titled “Apollo 11 Mission Overview.” Submit the publisher’s domain name without the protocol or page path.', 'nasa.gov|www.nasa.gov', 'Site-restricted search', 'overview hub', 'Paste the query in Google, then open the NASA article. In the address bar, take the domain between https:// and the first slash. You may omit the www. prefix.', 'Use the publisher’s domain. A search engine’s domain only identifies where you found the result.'],
    ['Publisher or writer?', 'Find the NASA mission overview and submit its individual byline.', 'Sarah A. Loff|Sarah Loff', 'Search and page inspection', 'overview hub', 'From the mission hub, select Read the Story under Apollo 11 Mission Overview. Find the article’s main title and read the person’s name above the publication date.', 'NASA is the publisher. The mission commander is the subject of the article.'],
    ['Flight versus surface journals', 'Use NASA’s mission hub as an index. What is the title of the resource devoted to operations on the Moon’s surface?', 'Apollo Lunar Surface Journal|Lunar Surface Journal|Apollo 11 Lunar Surface Journal', 'Search and outbound-link verification', 'hub journal', 'On the mission hub, find the heading about the two journals and read how NASA distinguishes what they cover. Open the linked Lunar Surface Journal from Fieldwork and verify its title.', 'The Flight Journal covers the non-surface portion of the mission.'],
    ['Planned versus flown', 'Search the flight plan index and the operations report. Submit the report number from the cover of the July 24 post-launch operations report.', 'M-932-69-11', 'Indexed search and PDF cover inspection', 'plan operation', 'Compare the flight plan’s date with the date printed at the top of page 1 of the post-launch report. On that same page, read the identifier after No. under the report heading.', 'The flight plan describes intent. AS-506 identifies the mission hardware, rather than the report.'],
    ['Trace a reused photograph', 'Start with the National Archives record for the Aldrin portrait. Follow its alternate-file label to the NASA image index and submit the original NASA frame ID.', 'AS11-40-5903', 'Cross-archive image provenance', 'nara photos portrait', 'Find the National Archives Local Identifier. Copy only the part starting at AS11 and ending before _alt. Search that portion in the NASA annotated image index, then confirm that the image and caption match the NASA photo record.', 'An archive filename and NASA’s frame identifier refer to related objects at different levels.'],
  ]],
  ['Identity & aliases', 'ID', [
    ['Official role lookup', 'Find the Apollo 11 prime crew roster. Submit the name of the command module pilot.', 'Michael Collins|Mike Collins|Collins', 'Official roster search', 'overview hub', 'Find the Crew section in the NASA overview and read the role beside each of the three names.', 'The mission commander and command module pilot are distinct crew positions.'],
    ['Resolve a published alias', 'Compare NASA’s roster with the Smithsonian object record. Submit the nickname shown for Edwin Aldrin.', 'Buzz', 'Cross-catalog identity matching', 'overview smithsonian', 'In NASA’s Crew section, look for the name in quotation marks between Edwin and Aldrin. In the Smithsonian page, look under Astronaut and check how the same crew member is listed.', 'The nickname and formal given name identify one historical crew member.'],
    ['Prime versus backup', 'Compare the prime and backup rosters in NASA’s overview. Submit the surname of the backup lunar module pilot.', 'Haise|Fred Haise|Fred W. Haise|Fred W Haise Jr', 'Roster disambiguation', 'overview finalPlan', 'In NASA’s overview, scroll to Backup Crew and locate the Lunar Module Pilot line. For a cross-check, open the final flight plan and find the crew-position table near the beginning. Compare the lunar module pilot in the backup column.', 'Aldrin is in the prime crew column.'],
    ['Decode a timeline role', 'Find the row labelled LMP on lunar surface in NASA’s event timeline. Use the prime crew roster to submit the surname of the person in that role.', 'Aldrin|Buzz Aldrin|Edwin Aldrin|Edwin E. Aldrin Jr.', 'Historical timeline and roster cross-check', 'timeline overview', 'Find the LMP row in the event timeline. LMP means Lunar Module Pilot. Open the NASA mission overview and find that role under Crew, above Backup Crew.', 'CDR means Commander. Use the prime roster for an event that actually happened during the flight.'],
    ['Resolve a source attribution', 'Resolve the identities in the famous Aldrin visor portrait. Submit the surname of the photographer, verified against NASA’s photo catalog and the journal commentary.', 'Armstrong|Neil Armstrong|Neil A. Armstrong', 'Cross-catalog attribution', 'portrait photos', 'Read the NASA caption and identify the photographed person and the person holding the camera. Copy the NASA Image ID into Find on the annotated index and check who is visible in the visor.', 'Aldrin is the photographed subject. NASA is the credited institution.'],
  ]],
  ['Domains & DNS', 'DN', [
    ['Reserved domain registration', 'Look up example.com in ICANN Registration Data Lookup and consult its reservation policy. Submit the organization’s acronym as named by the policy.', 'IANA|Internet Assigned Numbers Authority', 'ICANN Registration Data Lookup', 'icann rdap iana reserved', 'Look up example.com in ICANN Lookup or open the Verisign registry result for the same domain. Then open the IANA reserved-domain guidance and read RFC 6761 section 6.5 to identify the organization named in the reservation policy.', 'A registry, registrar, and organization holding a reserved name can be different entities.'],
    ['Pick the correct address record', 'Look up example.com with Google Dig. Submit the record type for the IPv4 address, without copying the current IP.', 'A', 'Google Admin Toolbox Dig', 'dig rfc', 'Enter example.com, switch between A and AAAA, and compare the address formats. Confirm the IPv4 record definition in the RFC.', 'AAAA is the IPv6 record type. Address values can change.'],
    ['Read a cached answer', 'Run an A lookup for example.com. Identify the TTL field and submit its unit.', 'seconds|second|s', 'Google Dig and a DNS standard', 'dig dnsResponse ttl', 'Look up the A record in Google Dig and select Raw View. If the result does not label TTL by name, open the Google Public DNS response and look for TTL under Answer. TTL means time to live. In RFC 1035 section 4.1.3, read the unit in the TTL definition.', 'The value can vary between lookups. The answer is the unit used to describe how long a record can be cached.'],
    ['Distinguish name servers from addresses', 'Compare DNS records for example.com. Submit the record type that lists the authoritative name servers for the domain.', 'NS', 'Google Dig and record interpretation', 'dig rfc', 'Compare target names in the NS result with addresses in the A result. Confirm the NS definition in RFC 1035 section 3.3.11.', 'An address record alone does not assign the authoritative name-server role.'],
    ['Interpret passive certificate evidence', 'Search public certificate logs for example.com. Submit the three-letter abbreviation of the certificate extension used to list DNS names. Use the certificate details or the IETF specification.', 'SAN|Subject Alternative Name', 'Certificate transparency log search', 'ct example certRfc reserved', 'Open one matching certificate entry and note its issuer and validity dates. Inspect the current browser certificate for example.com and compare the same fields if you can. In the browser certificate or RFC 5280 section 4.2.1.6, identify the extension listing DNS names and abbreviate its three words.', 'Certificate logs can include older certificates. An entry in the log establishes that a certificate was logged. Your browser shows the certificate served for your visit.'],
  ]],
  ['Images & metadata', 'IM', [
    ['Find a lunar image ID', 'In NASA’s image gallery, locate Aldrin with the deployed US flag and submit the ID of the gallery’s salute frame.', 'AS11-40-5875', 'NASA image catalog search', 'gallery photos', 'Find the flag salute entry in NASA’s compact gallery and confirm its frame in the annotated catalog.', 'Adjacent photographs show similar poses. Use the frame selected under the specified gallery caption.'],
    ['Compare adjacent photographs', 'In NASA’s History photo gallery, find the entry captioned as showing Aldrin’s boot and footprint together. Submit that frame ID.', 'AS11-40-5880', 'Side-by-side catalog inspection', 'gallery photos', 'Search the gallery for the boot and footprint. Open the annotated index and compare the neighboring images.', 'A photograph of a footprint alone is a plausible but different frame.'],
    ['Search from an image lead', 'Find the photograph NASA’s gallery describes as showing the approaching lunar module with Earthrise in the background at docking. Submit the NASA frame ID.', 'AS11-44-6642', 'Reverse-image search and catalog confirmation', 'gallery lens docking photos', 'Use the image URL from Tools to use in Google Lens. Review matches that show the lunar module and Earth on the horizon. Open the NASA photo record and compare its caption and NASA Photo ID. If Lens has no useful matches, compare the NASA record with the NASA History photo gallery.', 'Earthrise-only frames lack the approaching spacecraft.'],
    ['Embedded metadata versus catalog', 'Inspect a downloaded copy of the Aldrin visor portrait with ExifTool or your operating system’s file properties. Submit the NASA Data Set ID (Photo) that the authoritative catalog assigns to this item.', '69-059A-01A', 'ExifTool and NASA image catalog', 'portrait exif photos', 'Download the JPEG using the NASA record’s High resolution jpg file link. Inspect the file’s fields using ExifTool or Windows Properties as shown above. Return to the catalog and locate Data Set ID (Photo) under Ordering Information. Record where you found the identifier.', 'A file modification date records handling of the digital copy. The frame ID and dataset ID are separate catalog fields.'],
    ['Join an image series to mission context', 'Use the annotated image index and gallery to separate nearby Earthrise frames. Submit the frame where the index explicitly compares Mare Smythii with a Clementine image.', 'AS11-44-6550', 'Frame-sequence and provenance comparison', 'photos gallery', 'In the annotated image index, find the Clementine image code shown in Tools to use. Read the NASA frame header immediately above that comparison. Confirm the frame in the NASA History photo gallery.', 'A nearby Earthrise frame is nearly interchangeable visually, but its annotation has a different provenance trail.'],
  ]],
  ['Geolocation', 'GE', [
    ['Name the lunar region', 'Locate Apollo 11’s landing site using NASA’s image and the LROC traverse map. Submit the name of the surrounding lunar plain, called a mare, in English or Latin.', 'Sea of Tranquility|Sea of Tranquillity|Mare Tranquillitatis', 'NASA orbital image and LROC traverse map', 'lunarSite traverse overview', 'Find the descent stage in the NASA image. Open the LROC traverse map and read the site description below the map for the lunar plain’s name. Confirm it against Lunar Location in the mission overview.', 'Tranquility Base is the site. The mare is the larger region.'],
    ['Read a coordinate pair', 'In the LROC coordinates PDF, find the Apollo 11 LM row. Submit its east longitude to five decimals, as printed.', '23.47314|+23.47314|23.47314 E', 'LROC coordinate table and map', 'coordinates traverse', 'Find the Apollo 11 LM row in the PDF. Read the Longitude column to five decimal places. Cross-check the east longitude in the LROC traverse map’s site description.', 'A different Apollo site or rounded coordinates from a narrative overview will yield a different value.'],
    ['Ground truth from a panorama', 'Use the panorama index and terrain page to identify the crater Armstrong visited near the end of the excursion. Submit its name as used by the panorama index.', 'Little West Crater|Little West', 'Terrain and panorama comparison', 'crater terrain', 'Find Panorama Station 5. Compare the panorama caption and the labelled view of the terrain.', 'West Crater and Little West Crater are different features.'],
    ['Determine relative direction', 'Use the annotated traverse material to determine in which cardinal direction Little West Crater lies relative to the lunar module. Submit the direction.', 'east|E', 'LROC terrain and NASA panorama records', 'terrain crater traverse', 'Open the NASA panorama index and find Panorama Station 5. Read the direction in the caption from the lunar module to the crater. Compare the crater and the module labels in the terrain reconstruction.', 'Reversing the journey reverses the bearing.'],
    ['Reconcile two map products', 'Use NASA’s panorama notes and terrain reconstruction to corroborate the approximate separation between the lunar module and Little West Crater. Submit the rounded distance in metres.', '60|60 m|60 meters|60 metres', 'Cross-scale terrain corroboration', 'terrain crater traverse', 'In the terrain page, read the stated distance from the spacecraft to the crater rim. Find Panorama Station 5 in the panorama index to confirm the separation. Use the published distance because the traverse path can be longer than the straight-line separation.', 'Crater width is measured across the feature. This question asks for separation from the LM.'],
  ]],
  ['Archives & changes', 'AR', [
    ['Find an archived index', 'Use the Wayback Machine to open the original NASA History index from the dated capture. Compare its page heading with the live NASA History index and submit the mission number. If the replay fails, use the live index.', '11|Apollo 11', 'Wayback Machine and NASA History index', 'archive archiveCapture history archiveGuide', 'Paste the original history.nasa.gov URL into Wayback, or open the dated capture directly. Record the capture date from the archive banner and read the page heading inside the replay. Open NASA’s live index and compare that heading.', 'A capture timestamp describes the archived web page. It does not date the mission.'],
    ['Compare routes into an archive', 'Compare the current NASA hub with the History index. In the latter, find the titled transcript resource specifically for air-to-ground communications. Submit its title.', 'Technical Air to Ground Voice Transcript|Technical Air-to-Ground Voice Transcript', 'Archived index comparison', 'history hub archive archiveCapture', 'Find Voice Transcript under Documents on the NASA History index. Copy the link label for the air-to-ground record. Compare that entry with the NASA mission hub’s broader journal description, or verify it in the dated capture if available.', 'An onboard recorder transcript is a different record from air-to-ground traffic.'],
    ['Find an editorial correction', 'Use NASA’s web edition of its spacecraft chronology. Submit the corrected date for the LM #5 flight readiness test in YYYY-MM-DD.', '1969-06-02|02 Jun 1969|June 2 1969', 'Online edition and editorial annotation', 'chronology summary', 'Search the chronology for corrected typo. Read the date on the annotated row.', 'The vehicle readiness test is a separate nearby row.'],
    ['Separate plan revisions', 'Use the flight plan index to distinguish the preliminary option from the final plan. Submit the date printed for the preliminary Summary Flight Plan in YYYY-MM-DD.', '1969-04-15|April 15 1969|15 Apr 1969', 'NASA revision index and document headers', 'plan finalPlan', 'Find Preliminary Option 1 beside the Summary Flight Plan entry and copy its date. Open the final plan PDF and read the date on the cover to verify it is a later revision. Use the dates on the named entry and the PDF because the index repeats a date under multiple headings.', 'A file upload date or the date of the final plan does not identify the preliminary revision.'],
    ['Detect a transcript revision', 'Find the annotated lunar landing discussion where an earlier mishearing was corrected in 2014. Submit the corrected word that replaced “pitchover”.', 'switchover', 'Annotated transcript revision research', 'landing journal', 'Search within the landing chapter for 2014. Locate the editorial note and separate the earlier transcription from the correction.', 'Other occurrences describe a real vehicle maneuver rather than the corrected utterance.'],
  ]],
  ['Public records', 'PR', [
    ['Find a catalog document ID', 'Search NASA Technical Reports Server for the Apollo 11 press kit. Submit its numeric Document ID.', '19690022248', 'NASA Technical Reports Server', 'kit', 'Open the catalog entry and read Document ID in the bibliographic record.', 'The agency release number contains letters and identifies a different catalog field.'],
    ['Distinguish catalog and report numbers', 'Open the NTRS mission report entry and submit the report number that begins with MSC.', 'MSC-00171', 'NTRS and PDF cover comparison', 'report reportPdf', 'Locate the report numbers in NTRS and confirm the MSC number on the PDF cover.', 'The NASA-TM alias is valid but belongs to the other requested identifier family.'],
    ['Find accession in a second institution', 'Find the Smithsonian object record for Columbia. Submit the museum inventory number for the returned command module.', 'A19700102000', 'Smithsonian collection database', 'smithsonian overview', 'Open the collection entry, confirm the alternate name, and read Inventory Number in the catalog fields.', 'NASA’s CSM number identifies the mission hardware in a different numbering system.'],
    ['Resolve a manufacturing credit', 'Join NASA’s spacecraft name with the Smithsonian catalog entry, then submit the company recorded as the command module manufacturer.', 'North American Rockwell', 'Cross-institution collection search', 'overview smithsonian', 'Identify the command module from NASA’s payload listing. Verify the museum’s Manufacturer field for the same object.', 'The NASA credit line records the transfer, rather than the manufacturer.'],
    ['Trace the custody transfer', 'Match Columbia across NASA’s overview and the Smithsonian collection record. Submit the expanded name of the institution credited with transferring it.', 'National Aeronautics and Space Administration|NASA', 'Public custody record comparison', 'overview smithsonian', 'Match the spacecraft name, then distinguish the Smithsonian Credit Line from its Data Source and Manufacturer fields.', 'The institution publishing the current catalog entry is the recipient, rather than the credited transferor.'],
  ]],
  ['Timelines & logs', 'TL', [
    ['Read the launch log', 'Use NASA’s mission timeline to find liftoff. Submit the launch date in YYYY-MM-DD.', '1969-07-16|July 16 1969|16 Jul 1969', 'NASA mission timeline search', 'timeline overview', 'Find the liftoff row and read its GMT Date column.', 'Rollout and the countdown demonstration were prelaunch milestones.'],
    ['Translate the date boundary', 'NASA’s US narrative dates Armstrong’s first step July 20. Find the same event in NASA’s timeline and submit its Greenwich Mean Time (GMT) date in YYYY-MM-DD.', '1969-07-21|July 21 1969|21 Jul 1969', 'Timeline and time-zone comparison', 'timeline overview', 'Find the first-step row and copy its GMT time and date. Subtract four hours for US Eastern Daylight Time and notice the date goes back one day. Submit the date in the GMT Date column.', 'The two dates describe the same event in different time zones.'],
    ['Read a mission elapsed clock', 'Find the first-step row in NASA’s detailed timeline. Submit the ground elapsed time in HHH:MM:SS as given in the online table.', '109:24:15', 'Structured historical log search', 'timeline', 'Find the first-step row marked CDR, which means Commander. Read the GET column, meaning Ground Elapsed Time since launch. Copy the hours, minutes, and seconds with their colons.', 'The next column shows GMT and belongs to a different clock.'],
    ['Select the first incident in a series', 'Use NASA’s event timeline and mission report to identify the first computer alarm code during lunar descent. Submit the four digits.', '1202', 'NASA timeline and PDF event table', 'timeline reportPdf landing', 'Find LM 120 in the event timeline and use the earliest alarm row. In the mission report PDF, look for Table 5-I, Lunar Descent Event Times, to compare the computer-determined sequence. Submit the four-digit code from the earliest record.', 'The 1201 alarm is real and occurred later.'],
    ['Calculate the interval across two events', 'Find Armstrong’s first step and the LMP on lunar surface row for Aldrin in NASA’s timeline. Submit the elapsed time between the two events in MM:SS.', '19:01|00:19:01', 'Historical timeline and interval calculation', 'timeline overview', 'Read the GET column for both events. Subtract the first-step time (109:24:15) from Aldrin’s arrival time (109:43:16) by subtracting seconds and then minutes. Check that the same interval appears between the two GMT times.', 'The start of egress precedes Aldrin’s arrival on the surface.'],
  ]],
  ['Documents & attribution', 'DO', [
    ['Identify the press kit release', 'Open the press kit record or PDF. Submit the agency release identifier starting with 69.', '69-83K|NASA-NEWS-RELEASE-69-83K', 'Catalog metadata and PDF search', 'kit', 'Find the report-number field in NTRS. Confirm that the ending matches the cover of the press kit.', 'The numeric NTRS Document ID identifies the database entry.'],
    ['Find the institutional release month', 'Open the mission report PDF or catalog entry. Submit the month and year printed on the cover as YYYY-MM.', '1969-11|November 1969|Nov 1969', 'PDF cover and catalog date comparison', 'report reportPdf', 'Read the PDF cover date and verify the corresponding publication date in NTRS.', 'The flight and initial post-launch briefing happened months before the full mission report.'],
    ['Resolve a report alias', 'Use the NTRS entry for Apollo 11 mission report. Submit its report identifier in the NASA-TM series.', 'NASA-TM-X-62633', 'Bibliographic identifier comparison', 'report reportPdf', 'Find the Report Number fields and choose the one in the NASA Technical Memorandum series.', 'MSC-00171 is a parallel identifier from another organization’s numbering series.'],
    ['Distinguish signer and approver', 'In the July 24 operations report, submit the surname of the Apollo Program Director who submitted it.', 'Phillips|Sam C. Phillips|Sam Phillips|Samuel C. Phillips', 'PDF signature and role verification', 'operation management', 'On page 1, find From at the top and the Apollo Program Director’s signature below the recommendation. Open NASA’s management history and find Apollo Program Director to confirm the name if the scan is hard to read. Compare the signer’s title with the signature below Approval.', 'George Mueller signs the approval block.'],
    ['Compare report identities across repositories', 'Start with the cover of the November mission report. Use its report number to find the same document in NASA’s technical catalog. Submit its numeric NTRS Document ID.', '19700008096', 'PDF-to-catalog provenance join', 'reportPdf report', 'Search NTRS using the MSC number, then confirm the title and date against the PDF before reading the Document ID.', 'The searchable copy and its bibliographic record have different identifiers.'],
  ]],
  ['Networks & relationships', 'NE', [
    ['Find the recovery connection', 'Find which ship recovered the Apollo 11 crew. Submit the ship’s name.', 'USS Hornet|Hornet', 'NASA mission reference search', 'overview summary', 'Inspect the overview’s Landing section, then confirm the ship identity in the mission summary.', 'A landing region describes a location, while the recovery ship is the participating entity.'],
    ['Link the booster to the mission', 'Link Apollo 11 to its launch vehicle using the mission overview and flight plan. Submit the AS-series identifier.', 'AS-506|AS506', 'Cross-document entity graph', 'overview plan', 'Under Launch on NASA’s overview, identify the AS-series designation beside Saturn V. Look for the same designation in the NASA flight plan heading. Record the mission and vehicle as separate entities if you use the pivot board.', 'Saturn V identifies the vehicle family. The AS-series identifier ties this hardware to the mission.'],
    ['Map spacecraft and catalog IDs', 'Create a pivot for Columbia and join it to the museum object. Submit the CSM-series hardware designation in NASA’s payload listing.', 'CSM-107|CSM107', 'Hardware and accession relationship mapping', 'overview smithsonian', 'Find Columbia under Payload on NASA’s overview and record the identifier in parentheses. Match the named capsule to the Smithsonian object record. In your pivot board, add Columbia, its NASA hardware designation, and its museum inventory number as separate entities.', 'Eagle and its LM designation refer to the lunar module.'],
    ['Separate first-step feed from later coverage', 'Map Goldstone, Honeysuckle Creek, and Parkes to broadcast phases. Submit the station that carried Armstrong’s first step according to NASA’s broadcast account.', 'Honeysuckle Creek|Honeysuckle Creek Tracking Station', 'Broadcast relay and event provenance', 'broadcast timeline', 'Read the order of the station switches in the NASA account. Align that order with the first-step event in the timeline.', 'Parkes supplied later coverage. The first station in the broadcast sequence also differs from the station at the first step.'],
    ['Build an experiment provenance trail', 'Link the Early Apollo Scientific Experiments Package to the instrument intended for Earth-based laser distance measurements. Submit its four-letter abbreviation as printed in NASA’s preliminary science report.', 'LRRR', 'Experiment relationship graph and PDF glossary', 'science overview', 'Find the early experiment package in the mission overview or the preliminary science report. In the PDF, search for Laser Ranging Retroreflector and read the abbreviation in parentheses in the introductory summary. Check that the description says a laser pulse from Earth is reflected back for distance measurement.', 'The seismic experiment shares the deployment context but measures a different phenomenon.'],
  ]],
];

export function matchesPublicAnswer(value, {answer, aliases}) {
  const submitted = value.normalize('NFKC').trim().toLowerCase();
  const accepted = [answer, ...aliases].map(option => option.toLowerCase());
  if (/^[a-z]+\.[a-z]+$/i.test(answer)) return accepted.includes(submitted.replace(/\.$/, ''));
  if (/^\d+(?:[.:]\d+)*$/.test(answer)) {
    if (aliases.length === 0) return submitted === answer;
    const normalize = text => text.replace(/[\s°]/g, '').replace(/^\+/, '');
    return accepted.some(option => normalize(option) === normalize(submitted));
  }
  if (/^\d{4}-\d{2}(?:-\d{2})?$/.test(answer) && !/\p{L}/u.test(submitted)) return submitted === answer;
  const normalize = text => text.replace(/[^\p{L}\p{N}]/gu, '');
  return accepted.some(option => normalize(option) === normalize(submitted));
}

export const publicCases = groups.flatMap(([domain, prefix, cases]) => cases.map((entry, index) => {
  const [title, objective, answers, tool, keys, method, falseLead] = entry;
  const code = prefix + '-' + String(index + 1).padStart(2, '0');
  const sourceKeys = keys.split(' ');
  const sources = sourceKeys.map(key => {
    const [label, url] = source[key];
    return {label, url};
  });
  const [answer, ...aliases] = answers.split('|');
  const subject = prefix === 'DN' ? 'IANA’s reserved example.com domain' : 'NASA’s public Apollo 11 archive';
  return {
    id: 'public-' + code.toLowerCase(), code, title, domain, tier: tiers[index],
    track: 'public', summary: tool, briefing: 'Investigate ' + subject + ' through public records and passive research.',
    objective, tool, sources,
    hints: ['Start with ' + sources[0].label + '.', 'Use ' + tool + ' and keep the source field requested in the briefing in view.', method],
    walkthrough: {
      concept: domain, tools: toolsFor(prefix, index, sourceKeys), steps: [
        'Open ' + (code === 'SP-01' ? 'Google Search' : sources[0].label) + ' from the links above. Use the exact input in Tools to use when prompted below.',
        ...method.split(/(?<=[.!?]) (?=[A-Z])/),
        'Record the field, row, or caption that supports your finding, along with its source URL.',
        'Enter the finding in the answer field using the format requested in the briefing.',
      ],
      falseLead, parallel: tool + '. Save the public source URL and the relevant field or passage so the finding can be checked later.',
      answer, aliases,
    },
  };
}));

