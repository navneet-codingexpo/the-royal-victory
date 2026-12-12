import PageHero from '../components/PageHero';
import Seo from '../components/Seo';
import { successContent } from '../content/success';
import { usePublishedAchievers } from '../hooks/usePublishedAchievers';
import './SuccessPage.css';

export default function SuccessPage() {
  const { pageIntro, belief, phrases, championGroups } = successContent;
  const { people: publishedPeople } = usePublishedAchievers();
  const groups = championGroups.map((group) => ({
    ...group,
    people: (publishedPeople || [])
      .filter((person) => person.categoryId === group.id)
      .map((person) => ({
        id: person.id,
        name: person.name,
        designation: person.designation,
        image: person.image,
      })),
  }));

  return (
    <>
      <Seo
        title="Success & Recognition"
        description="Team Royal Victory Dream Riders celebrates Champion of the Month achievers."
      />

      <PageHero
        eyebrow={pageIntro.eyebrow}
        title={pageIntro.title}
        text={pageIntro.line}
      />

      <section className="section success-belief" aria-label="How we recognise people">
        <div className="container success-belief__grid">
          <p className="success-belief__brand">
            At <strong>{belief.brand}</strong>
          </p>
          <div className="success-belief__copy">
            <p>{belief.lead}</p>
            <p>{belief.text}</p>
          </div>
        </div>
        <ul className="container success-belief__points">
          {phrases.map((phrase) => (
            <li key={phrase}>{phrase}</li>
          ))}
        </ul>
      </section>

      {groups.map((group) => (
        <section
          key={group.id}
          id={group.id}
          className="section month-champions"
          aria-labelledby={`${group.id}-champions-heading`}
        >
          <div className="container">
            <div className="month-champions__title">
              <img src="/achievers/champion-cup.png" alt="" />
              <div className="month-champions__heading">
                <h2 id={`${group.id}-champions-heading`}>{group.title}</h2>
                {(group.notes || (group.note ? [group.note] : [])).map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
            {group.people.length ? (
              <ul className="month-champions__grid">
                {group.people.map((person) => (
                  <li key={person.id}>
                    <div className="month-champions__photo">
                      <img src={person.image} alt="" />
                    </div>
                    <h3>{person.name}</h3>
                    <p>{person.designation}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="month-champions__empty">Published achievers will appear here.</p>
            )}
          </div>
        </section>
      ))}
    </>
  );
}
