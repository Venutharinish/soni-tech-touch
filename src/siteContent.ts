import { CalendarClock, CircuitBoard, CodeXml, Database, HardDrive, Headset, Laptop, Network, Wrench, Camera } from 'lucide-react'

export const phone = '+91 79041 06535'
export const telephone = 'tel:+917904106535'
export const whatsapp = (message: string) => 'https://wa.me/917904106535?text=' + encodeURIComponent(message)

export const address = '75, GV Complex, Cinnery Vayal Main Road, Pallapatti, Salem – 9'
export const email = 'sonitechtouch@gmail.com'
export const hours = 'Monday–Saturday, 10 AM–7 PM'
export const googleReviewUrl = 'https://g.page/r/CcQkZ8qar0AiEAI/review'
export const mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Soni Tech Touch, ' + address + ', Tamil Nadu, India')
export const coreMint = 'CoreMint Technologies – Digital Solutions'
export const tagline = 'In Touch With The Future'
export const dataRecovery = {
  title: 'Data Recovery & Backup',
  path: '/services/data-recovery-backup/',
  slug: 'data-recovery-backup',
  icon: Database,
  description: 'Protect your valuable data with professional data recovery and reliable backup solutions. We help recover lost or inaccessible files and provide secure backup strategies to safeguard your personal and business data.',
}

export const services = [
  {
    title: 'Computer & Laptop Sales',
    icon: Laptop,
    description: 'Find the right system for everyday work, study, creative projects or business.',
    detail: 'Share the software you use, your budget and whether portability matters. We can discuss suitable configurations and current availability.',
  },
  {
    title: 'Laptop & Desktop Repair',
    icon: Wrench,
    description: 'Get help with slow performance, hardware faults and systems that won’t start.',
    detail: 'Tell us the model and what happens when the issue occurs. We can discuss a diagnosis and the next steps before work begins.',
  },
  {
    title: 'Custom PC Builds',
    icon: CircuitBoard,
    description: 'Plan a desktop around the work you do and the performance you need.',
    detail: 'Start with your software, games or workloads. We will discuss a balanced configuration and any preferences for size, noise or future upgrades.',
  },
  {
    title: 'Hardware Upgrades',
    icon: HardDrive,
    description: 'Explore compatible memory, storage and component upgrades.',
    detail: 'Share your model or current configuration to discuss RAM, SSDs and other changes that make sense for your system.',
  },
  {
    title: 'Software Solutions',
    icon: CodeXml,
    description: 'Get support with operating systems, applications and everyday setup.',
    detail: 'Describe the software issue or setup you need help with, including the operating system and any error messages you can share.',
  },
  {
    title: 'Networking Solutions',
    icon: Network,
    description: 'Plan and troubleshoot connections for home offices and business teams.',
    detail: 'Tell us about your workspace, equipment and coverage needs so we can discuss Wi-Fi, wired connections and shared devices.',
  },
  {
    title: 'Business IT Support',
    icon: Headset,
    description: 'Discuss practical support for workstations, networks and day-to-day IT.',
    detail: 'Share the number of users or devices and the issues affecting your team. We can discuss a support arrangement for your environment.',
  },
  {
    title: 'Annual Maintenance Services',
    icon: CalendarClock,
    description: 'Plan recurring checks and maintenance for the systems you rely on.',
    detail: 'Share the equipment you want covered and the kind of support you need. We can discuss scope, frequency and pricing with you.',
  },
  { title: 'Chip-Level Service', icon: CircuitBoard, description: 'Board-level fault diagnosis and repair assessment.', detail: 'Share your device model and symptoms.' },
  { title: 'CCTV Installation', icon: Camera, description: 'Surveillance solutions for homes and businesses.', detail: 'Share your site and coverage requirements.' },
  { title: 'Networking & NAS', icon: Network, description: 'Local networks, shared storage and backup solutions.', detail: 'Tell us about your network, users and storage needs.' },
  { title: coreMint, icon: CodeXml, description: 'Website development, billing software and business automation.', detail: 'Tell us your digital project requirements.' },
  dataRecovery,
] as const

export const questions = [
  ['Where is your shop located?', address + '. We are open ' + hours + '.'],
  ['How do I book a service?', 'Use the booking form to prepare your request, then send it to us on WhatsApp. We’ll follow up about availability and confirm the next step with you.'],
  ['What information should I share for a repair?', 'Include your device make and model, what went wrong and when the issue started. Keep passwords, payment details and other sensitive information out of your message.'],
  ['Can you recommend a custom PC or upgrade?', 'Yes. Tell us what you use your computer for, what you already own and your budget. We can discuss compatible options and current availability.'],
  ['Do you provide IT support for businesses?', 'Yes. We can discuss workstation setup, networking, ongoing IT support and annual maintenance based on your team’s needs.'],
  ['How do I find out the cost or turnaround time?', 'Cost and timing depend on the device, the work needed and parts availability. Share your requirements so we can discuss an estimate and the next steps.'],
] as const
