import type { GetStaticProps } from "next";
import { Bar } from "@/components/Bar";
import { Colophon } from "@/components/Colophon";
import { Contact, WriteDialog } from "@/components/Contact";
import { Experience, ExperienceKey } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { Notes } from "@/components/Notes";
import { Profile } from "@/components/Profile";
import { Research } from "@/components/Research";
import { Section } from "@/components/Section";
import { person, sections } from "@/content";
import { getNotes, type Note } from "@/lib/blogPosts";
import { useCurrentSection } from "@/lib/useCurrentSection";

type HomeProps = { notes: Note[]; year: number };

const IDS = sections.map((s) => s.id);
const [profile, experience, research, notesSection, contact] = sections;

export default function Home({ notes, year }: HomeProps) {
  const current = useCurrentSection(IDS);

  return (
    <>
      <a className="skip btn" href="#profile">
        Skip to the profile
      </a>
      <Bar current={current} />
      <main id="top">
        <Hero />
        <Section {...profile} here={current === profile.id} meta={person.based}>
          <Profile />
        </Section>
        <Section {...experience} here={current === experience.id} meta={<ExperienceKey />}>
          <Experience />
        </Section>
        <Section {...research} here={current === research.id}>
          <Research />
        </Section>
        <Section
          {...notesSection}
          here={current === notesSection.id}
          meta={
            <a className="link link-block" href={person.notes}>
              All notes <span aria-hidden="true">{"\u2197"}</span>
            </a>
          }
        >
          <Notes notes={notes} />
        </Section>
        <Section {...contact} here={current === contact.id}>
          <Contact />
        </Section>
      </main>
      <Colophon year={year} />
      <WriteDialog />
    </>
  );
}

// Note titles are read from blog/src/content/blog at build time, so the page makes no request.
export const getStaticProps: GetStaticProps<HomeProps> = async () => ({
  props: { notes: getNotes(), year: new Date().getFullYear() },
});
