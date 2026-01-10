export default function ComparisonSection() {
  return (
    <section className="max-w-5xl mx-auto border border-dashed border-neutral-300 bg-white px-6 py-8 mb-40">

      <header className="max-w-3xl mx-auto text-center space-y-4">
        <h2 className=" text-center text-3xl tracking-tighter">
          Designed With <span className="text-yellow-500">Care</span>, Not Just <span className="text-yellow-500">Convenience</span>
        </h2>
        <p className="text-sm text-neutral-600">
          A quiet comparison between Bondify and typical biodata tools.
        </p>
      </header>

      <div className="mt-12 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-dashed border-neutral-300">
              <th className="py-4 px-4 font-medium text-neutral-500">
                What Matters
              </th>
              <th className="py-4 px-4 font-medium text-neutral-600">
                Bondify
              </th>
              <th className="py-4 px-4 font-medium text-neutral-500">
                Typical Biodata Tools
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-dashed divide-neutral-300">

            <tr>
              <td className="py-4 px-4">Design approach</td>
              <td className="py-4 px-4">
                Handcrafted templates with visual balance and calm
              </td>
              <td className="py-4 px-4">
                Auto-generated, form-based layouts
              </td>
            </tr>

            <tr>
              <td className="py-4 px-4">Cultural sensitivity</td>
              <td className="py-4 px-4">
                Inspired by Indian art forms and traditions
              </td>
              <td className="py-4 px-4">
                Generic designs with no cultural context
              </td>
            </tr>

            <tr>
              <td className="py-4 px-4">Customization</td>
              <td className="py-4 px-4">
                Fonts, spacing, sections, headers, footers
              </td>
              <td className="py-4 px-4">
                Limited or fixed structure
              </td>
            </tr>

            <tr>
              <td className="py-4 px-4">Readability for elders</td>
              <td className="py-4 px-4">
                Typography and spacing chosen for clarity
              </td>
              <td className="py-4 px-4">
                Dense text and cluttered sections
              </td>
            </tr>

            <tr>
              <td className="py-4 px-4">PDF quality</td>
              <td className="py-4 px-4">
                Fixed-layout, print-ready, consistent everywhere
              </td>
              <td className="py-4 px-4">
                Formatting may break across devices
              </td>
            </tr>

            <tr>
              <td className="py-4 px-4">Philosophy</td>
              <td className="py-4 px-4">
                Respectful first introduction between families
              </td>
              <td className="py-4 px-4">
                Fast document generation
              </td>
            </tr>

          </tbody>
        </table>
      </div>

      <footer className="mt-10 max-w-3xl mx-auto text-center space-y-3">
        <p className="text-sm text-neutral-600">
          Bondify does not try to be louder — only more thoughtful.
        </p>

        <a
          href="/create"
          className="inline-flex items-center gap-2 text-sm text-yellow-600 hover:text-yellow-700 border border-dashed px-3 py-2 border-neutral-300"
        >
          Create your marriage biodata
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 7h10v10" />
            <path d="M7 17 17 7" />
          </svg>
        </a>
      </footer>

    </section>
  );
}
