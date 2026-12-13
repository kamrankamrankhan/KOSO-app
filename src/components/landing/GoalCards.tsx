type GoalCard = {
  title: string;
  body: string;
};

const CARDS: GoalCard[] = [
  {
    title: "Generate Leads",
    body: "Generating the optimal quantity and quality of leads doesn't have to be mutually exclusive. Learn how you can achieve both with solutions designed to identify, reach, and convert the best leads at scale.",
  },
  {
    title: "Increase Awareness",
    body: "Whether you're a start-up or an established business, driving real results starts with building your brand. Discover how to drive awareness of your brand by leaning into changing consumer behaviors across YouTube and Google.",
  },
  {
    title: "Grow Online Sales",
    body: "Consumers no longer follow a linear path from awareness to purchase - their journeys take many shapes. Learn how to connect with customers who are looking for your products or services and drive profitable sales with Google and YouTube.",
  },
  {
    title: "Grow Offline Sales",
    body: "Customers switch between shopping online and going in-store to find the products and services they need. Find out how you can bring more customers to your locations and connect in-store sales to online activity.",
  },
];

/** "View by marketing goal" section: four cards with a blue top bar. */
export default function GoalCards() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-[1470px] px-6 pt-[72px] pb-[110px] sm:pt-[110px] lg:px-10 lg:pt-[134px] lg:pb-[206px]">
        <h2 className="text-[28px] leading-tight font-bold text-[#3c4043] sm:text-[36px] lg:text-[40px]">
          View by marketing goal
        </h2>

        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-[18px]">
          {CARDS.map((card) => (
            <article
              key={card.title}
              className="flex flex-col overflow-hidden rounded-md border border-[#dadce0] bg-white shadow-[0_1px_2px_rgba(60,64,67,0.1)] transition-shadow hover:shadow-[0_2px_8px_rgba(60,64,67,0.2)]"
            >
              <div className="h-[9px] shrink-0 bg-[#1a73e8]" />
              <div className="flex flex-1 flex-col px-6 py-10 lg:px-[26px] lg:pt-12 lg:pb-11">
                <h3 className="text-xl leading-snug font-bold text-[#202124]">
                  {card.title}
                </h3>
                <p className="mt-[22px] text-[13px] leading-[1.75] text-[#5f6368]">
                  {card.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
