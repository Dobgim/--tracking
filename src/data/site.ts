// All site copy lives here so it can be edited without touching components.

export const brand = {
  name: 'EuroPostal',
  domain: 'europostal.org',
  url: 'https://europostal.org',
  logo: '/img/logo.svg',
  /** The only contact channel shown anywhere on the site. */
  email: 'support@europostal.com',
  tagline: 'Parcels and freight across Europe and beyond, tracked from pickup to doorstep.',
}

export interface NavLink {
  label: string
  to: string
}

export const mainNav: NavLink[] = [
  { label: 'Home', to: '/' },
  { label: 'Track', to: '/track' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export const hero = {
  image: '/img/hero-warehouse.jpg',
  eyebrow: 'Track. Ship. Deliver.',
  title: 'Every parcel, followed all the way home.',
  text: 'Enter your tracking number to see where your shipment is, when it left, and when it is expected at the door.',
}

export interface Service {
  icon: 'parcel' | 'plane' | 'ship' | 'truck' | 'doc' | 'pallet'
  title: string
  text: string
}

export const services: Service[] = [
  { icon: 'parcel', title: 'Parcel delivery', text: 'Door-to-door delivery for parcels of every size, with tracking from the first scan to the last.' },
  { icon: 'doc', title: 'Documents', text: 'Contracts, certificates and paperwork delivered with care and recorded at every hand-over.' },
  { icon: 'plane', title: 'Air freight', text: 'The fastest option for time-critical shipments between major European and international hubs.' },
  { icon: 'ship', title: 'Ocean freight', text: 'Cost-effective sea transport for larger and heavier consignments on long-distance routes.' },
  { icon: 'truck', title: 'Road freight', text: 'Flexible road transport across the continent for parcels, pallets and part loads.' },
  { icon: 'pallet', title: 'Pallet shipping', text: 'Palletised goods moved securely, with booking and tracking handled in one place.' },
]

export const shippingMethods = [
  { name: 'Standard', text: 'Reliable delivery at the best price for shipments that are not in a hurry.' },
  { name: 'Express', text: 'Faster handling and transport for shipments that need to arrive sooner.' },
  { name: 'Priority', text: 'Our quickest service, handled first at every stage of the journey.' },
]

export const steps = [
  { title: 'Find your number', text: 'Your tracking number is on your receipt or shipping confirmation. It starts with EP-.' },
  { title: 'Enter it above', text: 'Type or paste it into the tracking box and press Track.' },
  { title: 'Follow the journey', text: 'See the status, current location, every update so far and the estimated delivery date.' },
]

export const features = [
  {
    title: 'Live status on every shipment',
    text: 'Each scan and hand-over is added to the shipment history, so you always see the latest status and where your parcel is now.',
    image: '/img/img-cargo-hero.jpg',
    alt: 'Parcels being prepared for delivery',
  },
  {
    title: 'Clear dates, no guessing',
    text: 'See when your shipment was sent and when it is estimated to arrive, along with the shipping method and number of parcels.',
    image: '/img/img-svc-warehouse.jpg',
    alt: 'Sorting warehouse',
  },
]

export const faqs: { q: string; a: string }[] = [
  { q: 'Where do I find my tracking number?', a: 'It is on the receipt or confirmation you received when the shipment was booked. EuroPostal tracking numbers look like EP-2026-XXXXXXX.' },
  { q: 'Why can I not find my shipment?', a: 'Check that the number is typed exactly as shown, including the dashes. New shipments can take a short while to appear. If it still does not show, email us and include the number.' },
  { q: 'What do the shipping methods mean?', a: 'Standard is our regular service, Express is faster, and Priority is handled first at every stage of the journey.' },
  { q: 'How accurate is the estimated delivery date?', a: 'It is our best estimate when the shipment is booked. Customs checks, weather or holidays can change it, and the tracking page always shows the latest date.' },
  { q: 'How do I contact EuroPostal?', a: `Email us at support@europostal.com with your tracking number and we will reply as soon as we can.` },
]

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: 'Company',
    links: [
      { label: 'Home', to: '/' },
      { label: 'About', to: '/about' },
      { label: 'Services', to: '/services' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track a shipment', to: '/track' },
      { label: 'FAQs', to: '/#faq' },
      { label: 'Contact', to: '/contact' },
    ],
  },
]
