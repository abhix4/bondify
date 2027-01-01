import { PageHero } from "@/components/landing/sunshine";
export default function RefundPolicy() {
  return (
    <>
      {" "}
      <PageHero title="Refund policy">
        <p>
          Bondify is committed to fairness and transparency. This page explains how refunds work for
          our free and paid templates.
        </p>
      </PageHero>
      <article className="reading">
        <section>
          <h2>Free Templates</h2>

          <p>
            All free templates on Bondify are available at no cost. Since no payment is involved,
            refunds do not apply to free templates.
          </p>
        </section>

        <section>
          <h2>Paid (Premium) Templates</h2>

          <p>
            A confirmed payment unlocks the selected biodata or video template for personal use, or
            one wedding website with the selected theme. Paid website hosting lasts 12 months from
            first publication. You can retry a download without paying again.
          </p>

          <p>
            Because of the nature of digital content, refunds are generally not provided once a
            template has been accessed, downloaded or published. A full refund ends access to that
            purchase and unpublishes any site using it. Contact us before requesting a refund if you
            need help saving your RSVP records.
          </p>
        </section>

        <section>
          <h2>When a Refund May Be Considered</h2>

          <p>
            While we do not offer automatic refunds, we understand that genuine issues can occur. A
            refund may be considered in the following cases:
          </p>

          <ul>
            <li>Duplicate payment for the same template</li>
            <li>Payment completed but template not accessible due to a technical issue</li>
            <li>Incorrect charge caused by a system error</li>
          </ul>

          <p>
            In such cases, please contact us within a reasonable time after purchase so we can
            review the issue fairly.
          </p>
        </section>

        <section>
          <h2>When Refunds Are Not Provided</h2>

          <ul>
            <li>Change of mind after accessing or downloading a template</li>
            <li>Preference for a different design or style</li>
            <li>Accidental purchase without reviewing template details</li>
            <li>Misuse or misunderstanding of customization options</li>
          </ul>

          <p>
            We encourage users to carefully review template previews and descriptions before
            completing a purchase.
          </p>
        </section>

        <section>
          <h2>How to Request Support</h2>

          <p>
            If you believe you qualify for a refund under the conditions mentioned above, please
            reach out to us with your payment details and a brief explanation of the issue.
          </p>

          <p>
            <a href="mailto:hello@bondify.art">hello@bondify.art</a>
          </p>

          <p>
            We aim to review and respond to refund-related requests within a reasonable timeframe.
          </p>
        </section>

        <footer>
          <p>
            Bondify believes in building trust through clarity and fairness. Thank you for
            supporting thoughtful design and craftsmanship.
          </p>
        </footer>
      </article>
    </>
  );
}
