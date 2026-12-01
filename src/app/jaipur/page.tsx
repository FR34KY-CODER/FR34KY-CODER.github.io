import Image from "next/image";
import Link from "next/link";
export const metadata = {
  title: "Jaipur · Ojasvi Goyal",
  description:
    "The walled city, cafés, kitchens and working neighbourhoods of Rajasthan’s capital.",
};
const places = [
  {
    area: "The walled city",
    name: "Hawa Mahal to Johari Bazaar",
    copy: "Start at the honeycomb façade of Hawa Mahal. Nearby, jewellers and silversmiths work along Johari Bazaar. The broad shopping streets meet at public squares called chaupars, part of the grid laid out for the new capital in 1727.",
    source: "UNESCO city guide",
    url: "https://whc.unesco.org/en/list/1605/",
  },
  {
    area: "Cafés",
    name: "Coffee between galleries",
    copy: "At Jawahar Kala Kendra, a visit to the galleries can end at Indian Coffee House. Across town, Anokhi Café sits above the shops on Prithviraj Road in C Scheme.",
    source: "Anokhi Café location",
    url: "https://online.mnit.ac.in/About_Jaipur/cafes/en/anokhi.php",
  },
  {
    area: "Restaurants & street food",
    name: "A table in the bazaar",
    copy: "Laxmi Misthan Bhandar brings a sweet shop and a vegetarian restaurant under one roof in Johari Bazaar. For a meal shared across several stalls, Masala Chowk gathers local street food at Ram Niwas Garden.",
    source: "Laxmi Misthan Bhandar",
    url: "https://lmbsweets.com/about-us/",
  },
  {
    area: "Heritage",
    name: "From Amer to the observatory",
    copy: "Amer Fort looks down from the hills outside the old capital. In the walled city, the stone instruments at Jantar Mantar and the courtyards of City Palace are within walking distance of each other.",
    source: "Rajasthan Tourism",
    url: "https://www.tourism.rajasthan.gov.in/jaipur.html",
  },
  {
    area: "Work & townships",
    name: "Many kinds of working day",
    copy: "Jaipur runs on very different scales. A jewellery workshop opens onto a bazaar lane. Software teams work across client time zones. On the Ajmer Road side of the city, Mahindra World City brings IT and manufacturing into a planned business township. These places share a capital, with very different commutes and rhythms.",
    source: "Mahindra World City Jaipur",
    url: "https://www.mahindralifespaces.com/mahindra-world-city/jaipur/",
  },
];
export default function Jaipur() {
  return (
    <article className="jaipur-guide">
      <header>
        <div>
          <p>Rajasthan · India</p>
          <h1>Jaipur</h1>
          <h2>The Pink City</h2>
          <p>
            Rajasthan’s capital stretches from craft-lined bazaars and palace
            courtyards to café neighbourhoods and business townships.
          </p>
        </div>
        <Image
          priority
          src="/images/jaipur-city.webp"
          alt="Illustration of Hawa Mahal rising above a Jaipur market street"
          width={1440}
          height={960}
        />
      </header>
      <div className="city-stops">
        {places.map((place) => (
          <section key={place.area}>
            <p>{place.area}</p>
            <div>
              <h2>{place.name}</h2>
              <p>{place.copy}</p>
              <a href={place.url} target="_blank" rel="noreferrer">
                {place.source} ↗
              </a>
            </div>
          </section>
        ))}
      </div>
      <Link href="/life">Personal photo journal ↗</Link>
    </article>
  );
}
