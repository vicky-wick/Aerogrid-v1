import { Link } from 'react-router-dom'
import { PageHeader, CTA } from '../components/PageHeader'
import Explorer from '../sections/Explorer'
import Network from '../sections/Network'
import Business from '../sections/Business'
import Applications from '../sections/Applications'
import DefenceSection from '../sections/Defence'
import AboutSection from '../sections/About'

export function Technology() {
  return (
    <>
      <PageHeader
        eyebrow="Technology"
        title={<>Autonomous docking. <span className="brand-text">Conductive charging.</span></>}
        text="A weatherproof station with a proprietary docking design, automatic electrical connection and fast conductive charging — networked so drones can hop from station to station."
      />
      <Explorer />
      <Network />
      <Business />
      <CTA />
    </>
  )
}

export function ApplicationsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Applications"
        title="One network. Every mission."
        text="Shared, multi-drone-compatible infrastructure removes the biggest barrier to fleet adoption across industries."
        image="/images/agriculture.jpg"
      />
      <Applications header={false} />
      <CTA />
    </>
  )
}

export function Defence() {
  return <DefenceSection />
}

export function About() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Infrastructure for the next era of flight."
        text="AeroGrid Technologies Pvt Ltd is building a widespread network of weatherproof autonomous docking stations that give drones virtually unlimited endurance through multi-hop charging — across urban, industrial, rural, coastal and route-based areas."
      />
      <AboutSection header={false} />
      <CTA />
    </>
  )
}

export function NotFound() {
  return (
    <PageHeader eyebrow="404" title="This page drifted off course." text={<Link to="/" className="btn-lime mt-2">Back to home <span className="dot">→</span></Link>} />
  )
}
