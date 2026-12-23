
import { Link } from "react-router";
import Seo from "../components/Seo";
import "./About.css";

const values = [
  {
    icon: "✦",
    title: "Creativity",
    description:
      "We believe every brand has a unique story. We create engaging digital experiences that help businesses stand out.",
  },
  {
    icon: "◈",
    title: "Innovation",
    description:
      "We embrace new ideas, technologies and marketing strategies to help brands stay relevant in a changing digital world.",
  },
  {
    icon: "◎",
    title: "Transparency",
    description:
      "We value honest communication, clear strategies and meaningful relationships with every client.",
  },
  {
    icon: "↗",
    title: "Growth",
    description:
      "We focus on measurable progress, stronger brand visibility and long-term business growth.",
  },
];

const services = [
  "Social Media Management",
  "Brand Promotion",
  "Digital Marketing",
  "Content Creation",
  "Influencer Marketing",
  "Creative Campaigns",
];

export default function About() {
  return (
    <main className="about-page">
      <Seo
        title="About Us | Akash Digital Agency"
        description="Discover Akash Digital Agency. We help businesses grow through social media management, brand promotion, digital marketing and creative campaigns."
        keywords="about Akash Digital Agency, digital marketing agency, social media management, brand promotion, digital growth"
      />

      {/* HERO */}

      <section className="about-hero">
        <div className="about-hero-bg about-hero-bg-one" />
        <div className="about-hero-bg about-hero-bg-two" />

        <div className="about-container about-hero-content">
          <span className="about-eyebrow">
            WHO WE ARE
          </span>

          <h1>
            We Turn Your
            <span> Digital Vision </span>
            Into Reality.
          </h1>

          <p>
            We are Akash Digital Agency — a creative digital marketing
            agency helping businesses build powerful brands, connect with
            audiences and grow in the digital world.
          </p>

          <div className="about-hero-actions">
            <Link to="/contact" className="about-btn-primary">
              Let's Work Together <span>↗</span>
            </Link>

            <Link to="/services" className="about-btn-outline">
              Explore Our Services
            </Link>
          </div>

          <div className="about-hero-note">
            <span className="about-live-dot" />
            Creative thinking. Digital strategies. Real growth.
          </div>
        </div>

        <div className="about-hero-decoration">
          <span>ADA</span>
        </div>
      </section>

      {/* INTRODUCTION */}

      <section className="about-intro about-container">
        <div className="about-intro-left">
          <span className="about-eyebrow">ABOUT OUR AGENCY</span>

          <h2>
            More Than Marketing.
            <span> We Build Brands.</span>
          </h2>
        </div>

        <div className="about-intro-right">
          <p>
            In today's digital-first world, having an online presence is
            essential. But making your brand memorable requires more than
            simply being online.
          </p>

          <p>
            At Akash Digital Agency, we combine creativity, strategy and
            digital expertise to help businesses communicate their value,
            reach the right audience and create meaningful connections.
          </p>

          <p>
            From social media management to brand promotion and creative
            campaigns, we work to turn your business goals into digital
            opportunities.
          </p>
        </div>
      </section>

      {/* MISSION AND VISION */}

      <section className="about-purpose">
        <div className="about-container">
          <div className="about-section-heading">
            <span className="about-eyebrow">OUR PURPOSE</span>
            <h2>
              What Drives <span>Us Forward</span>
            </h2>
            <p>
              Our purpose is simple: help businesses make a stronger impact
              through meaningful digital experiences.
            </p>
          </div>

          <div className="about-purpose-grid">
            <article className="about-purpose-card mission">
              <div className="about-purpose-icon">✦</div>
              <span>01 / OUR MISSION</span>
              <h3>Empowering Brands to Grow</h3>
              <p>
                Our mission is to empower businesses with creative ideas,
                effective digital marketing strategies and impactful brand
                communication that helps them grow and connect with their
                audiences.
              </p>
            </article>

            <article className="about-purpose-card vision">
              <div className="about-purpose-icon">◎</div>
              <span>02 / OUR VISION</span>
              <h3>Creating a Digital Future</h3>
              <p>
                Our vision is to become a trusted digital growth partner for
                businesses by delivering innovative, creative and result-focused
                digital solutions.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* VALUES */}

      <section className="about-values about-container">
        <div className="about-section-heading">
          <span className="about-eyebrow">WHAT WE BELIEVE IN</span>
          <h2>
            Our Core <span>Values</span>
          </h2>
          <p>
            The principles that guide our work, relationships and approach
            to every project.
          </p>
        </div>

        <div className="about-values-grid">
          {values.map((value, index) => (
            <article className="about-value-card" key={value.title}>
              <div className="about-value-top">
                <span className="about-value-icon">{value.icon}</span>
                <span className="about-value-number">
                  0{index + 1}
                </span>
              </div>

              <h3>{value.title}</h3>
              <p>{value.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* SERVICES */}

      <section className="about-services">
        <div className="about-container about-services-layout">
          <div className="about-services-content">
            <span className="about-eyebrow">WHAT WE DO</span>

            <h2>
              Everything Your Brand Needs
              <span> To Move Forward.</span>
            </h2>

            <p>
              We bring creative thinking and digital execution together
              to help your business build its identity and reach its goals.
            </p>

            <Link to="/services" className="about-btn-primary">
              Discover Our Services <span>↗</span>
            </Link>
          </div>

          <div className="about-services-list">
            {services.map((service, index) => (
              <div className="about-service-item" key={service}>
                <span className="about-service-number">
                  0{index + 1}
                </span>

                <h3>{service}</h3>

                <span className="about-service-arrow">↗</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}

      <section className="about-cta about-container">
        <div className="about-cta-content">
          <span className="about-eyebrow">LET'S CREATE SOMETHING GREAT</span>

          <h2>
            Your Next Big Move
            <span> Starts Here.</span>
          </h2>

          <p>
            Have a business idea, a brand to build or a digital goal to
            achieve? Let's discuss how we can work together.
          </p>

          <Link to="/contact" className="about-btn-primary">
            Contact Our Team <span>↗</span>
          </Link>
        </div>

        <div className="about-cta-decoration">ADA.</div>
      </section>
    </main>
  );
}
