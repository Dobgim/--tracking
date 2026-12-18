// All site copy lives here so it can be edited without touching components.
// Photos in /img/photos are royalty-free stock from Pexels (Pexels License).

export const brand = {
  name: 'EuroPostal',
  domain: 'europostal.org',
  url: 'https://europostal.org',
  logo: '/img/logo.svg',
  /** The only contact channel shown anywhere on the site. */
  email: 'contact@europostal.org',
  phone: '+1(940)6191617',
  phoneHref: 'tel:+19406191617',
  tagline: 'Parcels and freight across Europe and beyond, tracked from pickup to doorstep.',
}

export const img = {
  heroPort: '/img/photos/hero-port.jpg',
  containers: '/img/photos/containers-yard.jpg',
  sea: '/img/photos/sea-freight.jpg',
  air: '/img/photos/air-freight.jpg',
  rail: '/img/photos/rail-freight.jpg',
  trucks: '/img/photos/trucks-highway.jpg',
  van: '/img/photos/delivery-van.jpg',
  vanTeam: '/img/photos/van-delivery-team.jpg',
  scooter: '/img/photos/scooter-courier.jpg',
  packing: '/img/photos/packing-box.jpg',
  docs: '/img/photos/shipping-docs.jpg',
  forklift: '/img/photos/forklift.jpg',
  pallets: '/img/photos/warehouse-pallet.jpg',
  warehouseTeam: '/img/photos/warehouse-team.jpg',
  handshake: '/img/photos/team-handshake.jpg',
  shopping: '/img/photos/ecommerce-shopping.jpg',
  warehouse: '/img/hero-warehouse.jpg',
  cargo: '/img/img-cargo-hero.jpg',
  freight: '/img/img-about-freight.jpg',
  ocean: '/img/img-svc-ocean.jpg',
  sorting: '/img/img-svc-warehouse.jpg',
}

export interface NavLink {
  label: string
  to: string
}

export interface NavItem extends NavLink {
  /** Dropdown entries; `to` of the parent is used for the click on small screens. */
  children?: (NavLink & { text?: string })[]
}

export const mainNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Track', to: '/track' },
  {
    label: 'Services',
    to: '/services',
    children: [
      { label: 'All services', to: '/services', text: 'Everything we deliver, in one place' },
      { label: 'Parcel delivery', to: '/services#parcel', text: 'Door-to-door, any size' },
      { label: 'Air freight', to: '/services#air', text: 'Fastest for urgent shipments' },
      { label: 'Ocean freight', to: '/services#ocean', text: 'Large and heavy consignments' },
      { label: 'Road freight', to: '/services#road', text: 'Flexible across the continent' },
      { label: 'Pallet shipping', to: '/services#pallet', text: 'Palletised goods, tracked' },
      { label: 'Documents', to: '/services#documents', text: 'Paperwork handled with care' },
    ],
  },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Industries', to: '/industries' },
  {
    label: 'Company',
    to: '/about',
    children: [
      { label: 'About us', to: '/about', text: 'Who we are and how we work' },
      { label: 'FAQ', to: '/faq', text: 'Answers to common questions' },
      { label: 'Shipping policy', to: '/shipping-policy', text: 'What we can and cannot carry' },
      { label: 'Contact', to: '/contact', text: 'Email our support team' },
    ],
  },
  { label: 'Contact', to: '/contact' },
]

export const hero = {
  image: img.heroPort,
  eyebrow: 'Track. Ship. Deliver.',
  title: 'Every parcel, followed all the way home.',
  text: 'Enter your tracking number to see where your shipment is on the live map, when it left, and when it is expected at the door.',
}

export interface Service {
  id: string
  icon: 'parcel' | 'plane' | 'ship' | 'truck' | 'doc' | 'pallet'
  title: string
  text: string
  long: string
  points: string[]
  image: string
}

export const services: Service[] = [
  {
    id: 'parcel', icon: 'parcel', title: 'Parcel delivery', image: img.vanTeam,
    text: 'Door-to-door delivery for parcels of every size, with tracking from the first scan to the last.',
    long: 'From a small box to a multi-parcel order, we collect, sort and deliver to homes and businesses, with every step recorded on your tracking page.',
    points: ['Home and business delivery', 'Multi-parcel shipments under one tracking number', 'Standard, Express or Priority'],
  },
  {
    id: 'air', icon: 'plane', title: 'Air freight', image: img.air,
    text: 'The fastest option for time-critical shipments between major European and international hubs.',
    long: 'When time matters most, air freight moves your goods between major airports with priority handling at each end of the journey.',
    points: ['Ideal for urgent or high-value goods', 'Airport-to-door delivery', 'Customs paperwork guidance'],
  },
  {
    id: 'ocean', icon: 'ship', title: 'Ocean freight', image: img.sea,
    text: 'Cost-effective sea transport for larger and heavier consignments on long-distance routes.',
    long: 'For large volumes and long distances, sea freight offers the best value, with your shipment followed from port to port and on to its destination.',
    points: ['Full and shared container loads', 'Port-to-door options', 'Status updates at every port'],
  },
  {
    id: 'road', icon: 'truck', title: 'Road freight', image: img.trucks,
    text: 'Flexible road transport across the continent for parcels, pallets and part loads.',
    long: 'Our road network connects cities across Europe, giving you a dependable, flexible option for parcels, pallets and part loads.',
    points: ['Cross-border road transport', 'Part and full loads', 'Scheduled and on-demand collections'],
  },
  {
    id: 'pallet', icon: 'pallet', title: 'Pallet shipping', image: img.forklift,
    text: 'Palletised goods moved securely, with booking and tracking handled in one place.',
    long: 'Palletised goods are handled with the right equipment at every stage, from collection and sorting to final delivery.',
    points: ['Single pallets or multiple', 'Forklift and tail-lift handling', 'Weight recorded on every shipment'],
  },
  {
    id: 'documents', icon: 'doc', title: 'Documents', image: img.docs,
    text: 'Contracts, certificates and paperwork delivered with care and recorded at every hand-over.',
    long: 'Important paperwork deserves care. Documents are handled separately from heavy freight and recorded at each hand-over until delivery.',
    points: ['Contracts, certificates and records', 'Recorded hand-overs', 'Express and Priority options'],
  },
]

export const shippingMethods = [
  { name: 'Standard', text: 'Reliable delivery at the best price for shipments that are not in a hurry.' },
  { name: 'Express', text: 'Faster handling and transport for shipments that need to arrive sooner.' },
  { name: 'Priority', text: 'Our quickest service, handled first at every stage of the journey.' },
]

export const steps = [
  { title: 'Find your number', text: 'Your tracking number is on your receipt or shipping confirmation. It starts with EP-.' },
  { title: 'Enter it above', text: 'Type or paste it into the tracking box and press Track.' },
  { title: 'Follow the journey', text: 'See the status, the live map, every update so far and the estimated delivery date.' },
]

export const journey = [
  { title: 'Booking and hand-over', image: img.packing, text: 'Your shipment is booked with its shipping method, weight and number of parcels, and receives a tracking number starting with EP-.', points: ['Tracking number issued straight away', 'Sender and recipient details recorded'] },
  { title: 'Collection and sorting', image: img.pallets, text: 'Parcels are collected and taken to a sorting centre, where they are scanned, sorted and routed towards their destination.', points: ['Scanned on arrival and departure', 'Status updated to Picked Up and Processing'] },
  { title: 'In transit', image: img.trucks, text: 'Your shipment travels by road, air or sea. Each hand-over is added to the history and the live map shows where it is now.', points: ['Current location on the live map', 'Every update listed with date and time'] },
  { title: 'Customs, when needed', image: img.docs, text: 'Shipments crossing a customs border are checked by the authorities. The tracking page shows when clearance is in progress.', points: ['Customs Clearance status shown', 'Estimated delivery kept up to date'] },
  { title: 'Out for delivery', image: img.van, text: 'On the final day your shipment is loaded for delivery and brought to the recipient’s delivery address.', points: ['Out for Delivery status on the day', 'Delivered status and date recorded'] },
]

export const industries = [
  { title: 'E-commerce and online shops', image: img.shopping, text: 'Send orders to customers across Europe and give them a tracking link they can follow themselves.', points: ['Multi-parcel orders', 'Tracking link for every customer', 'Standard to Priority speeds'] },
  { title: 'Retail and wholesale', image: img.warehouseTeam, text: 'Move stock between warehouses, stores and suppliers by parcel, pallet or part load.', points: ['Pallet and part-load options', 'Regular scheduled shipments', 'Weight recorded on every load'] },
  { title: 'Manufacturing and parts', image: img.forklift, text: 'Get components and finished goods where they need to be, with clear dates for planning.', points: ['Road, air and sea freight', 'Estimated delivery on every shipment', 'Shipment history for your records'] },
  { title: 'Legal, finance and documents', image: img.docs, text: 'Deliver contracts, certificates and records with every hand-over recorded.', points: ['Recorded hand-overs', 'Express and Priority options', 'Delivery date confirmed'] },
  { title: 'Personal shipments', image: img.packing, text: 'Sending a gift, belongings or a parcel to family? Follow it on the live map until it arrives.', points: ['Simple tracking by number', 'Live map and full history', 'One support email for help'] },
]

export const values = [
  { icon: 'clock' as const, title: 'Clear, up-to-date tracking', text: 'Status, current location on the live map, and the full history on one page.' },
  { icon: 'calendar' as const, title: 'Honest delivery dates', text: 'An estimated delivery date on every shipment, updated if anything changes.' },
  { icon: 'shield' as const, title: 'Careful handling', text: 'Parcels, documents and pallets handled with the right care at each stage.' },
  { icon: 'mail' as const, title: 'One place for help', text: `A single support address, ${brand.email}, for every question.` },
]

export const faqGroups: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: 'Tracking',
    items: [
      { q: 'Where do I find my tracking number?', a: 'It is on the receipt or confirmation you received when the shipment was booked. EuroPostal tracking numbers look like EP-2026-XXXXXXX.' },
      { q: 'Why can I not find my shipment?', a: 'Check that the number is typed exactly as shown, including the dashes. New shipments can take a short while to appear. If it still does not show, email us and include the number.' },
      { q: 'What does the live map show?', a: 'The red marker is where the shipment started, the blue marker is its destination, and the package marker shows its current location and status. The tracking page refreshes on its own every 30 seconds.' },
      { q: 'How often is tracking updated?', a: 'Every time the shipment is scanned or handed over, a new update is added to the history with its date, time and location.' },
    ],
  },
  {
    title: 'Delivery',
    items: [
      { q: 'What do the shipping methods mean?', a: 'Standard is our regular service, Express is faster, and Priority is handled first at every stage of the journey.' },
      { q: 'How accurate is the estimated delivery date?', a: 'It is our best estimate when the shipment is booked. Customs checks, weather or holidays can change it, and the tracking page always shows the latest date.' },
      { q: 'What happens if my shipment is On Hold or Delayed?', a: 'The status explains that the shipment is waiting, for example for customs or an address check. Email us with your tracking number if you need more details.' },
      { q: 'Can I change the delivery address?', a: 'Email us as early as possible with your tracking number and the new address, and we will tell you whether it can still be changed.' },
    ],
  },
  {
    title: 'Shipping and support',
    items: [
      { q: 'What items cannot be shipped?', a: 'Dangerous goods, illegal items and some restricted goods cannot be carried. See our shipping policy for the full list.' },
      { q: 'Do international shipments go through customs?', a: 'Shipments crossing a customs border are checked by the authorities, and duties or taxes may apply. The tracking page shows when clearance is in progress.' },
      { q: 'How do I contact EuroPostal?', a: `Email us at ${brand.email} with your tracking number and we will reply as soon as we can.` },
    ],
  },
]

/** The short FAQ shown on the home page. */
export const faqs = faqGroups.flatMap((g) => g.items).slice(0, 6)

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: 'Services',
    links: [
      { label: 'Parcel delivery', to: '/services#parcel' },
      { label: 'Air freight', to: '/services#air' },
      { label: 'Ocean freight', to: '/services#ocean' },
      { label: 'Road freight', to: '/services#road' },
      { label: 'Pallet shipping', to: '/services#pallet' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'How it works', to: '/how-it-works' },
      { label: 'Industries', to: '/industries' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track a shipment', to: '/track' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Shipping policy', to: '/shipping-policy' },
      { label: 'Privacy policy', to: '/privacy' },
      { label: 'Terms of service', to: '/terms' },
    ],
  },
]
