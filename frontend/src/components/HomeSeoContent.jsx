import { Link } from 'react-router-dom';

// Useful, crawlable homepage copy and direct internal links. This mirrors how
// strong commerce homepages explain their offer and lead both people and
// search engines into the catalogue, without adding another API request or
// any JavaScript dependency to the critical path.
export default function HomeSeoContent() {
  return (
    <section className="section container home-seo-content" aria-labelledby="home-seo-heading">
      <div className="home-seo-copy">
        <h2 id="home-seo-heading">Wholesale & retail mobile phone spare parts in Bangladesh</h2>
        <p>
          Noyon Telecom sells both wholesale (পাইকারি) and retail (খুচরা): individual customers
          can buy a single display or part, and repair shops, service centres and dealers get
          wholesale rates. Spare parts for popular Apple, Samsung, Xiaomi, Oppo, Vivo, Realme,
          Tecno and Infinix models, from our shop at Gulistan Shopping Complex, Dhaka. Find the
          exact part by brand, phone model or part type and order online, or request a wholesale
          quote directly from the product page.
        </p>
      </div>

      <div className="home-seo-grid">
        <div>
          <h3>Shop replacement parts</h3>
          <p>Browse commonly requested repair parts with clear compatibility and product photos.</p>
          <nav aria-label="Popular spare-part categories">
            <Link to="/category/display">Mobile displays</Link>
            <Link to="/category/back-glass">Back glass</Link>
            <Link to="/category/charging-logic">Charging Logic</Link>
            <Link to="/category/camera">Mobile cameras</Link>
            <Link to="/category/sim-tray">SIM trays</Link>
            <Link to="/category/speaker">Speakers</Link>
            <Link to="/category/frame">Middle frames</Link>
            <Link to="/category/flex">Flex cables</Link>
            <Link to="/category/logic-board">Logic boards</Link>
          </nav>
        </div>

        <div>
          <h3>Parts for leading phone brands</h3>
          <p>Use a brand page to reach its available models and every compatible part faster.</p>
          <nav aria-label="Popular mobile phone brands">
            <Link to="/brand/apple">iPhone parts</Link>
            <Link to="/brand/samsung">Samsung parts</Link>
            <Link to="/brand/xiaomi">Xiaomi parts</Link>
            <Link to="/brand/oppo">Oppo parts</Link>
            <Link to="/brand/vivo">Vivo parts</Link>
            <Link to="/brand/realme">Realme parts</Link>
            <Link to="/brand/infinix">Infinix parts</Link>
            <Link to="/brand/tecno">Tecno parts</Link>
            <Link to="/brand/honor">Honor parts</Link>
            <Link to="/brand/motorola">Motorola parts</Link>
          </nav>
        </div>

        <div>
          <h3>For retail customers and repair businesses</h3>
          <p>
            Retail customers can order a single piece with cash on delivery. Products are checked
            before dispatch, with delivery across Bangladesh and wholesale support for bulk
            requirements.
          </p>
          <nav aria-label="Dealer and customer information">
            <Link to="/register">Become a dealer</Link>
            <Link to="/delivery-policy/">Delivery information</Link>
            <Link to="/warranty-policy/">Warranty policy</Link>
            <Link to="/contact/">Contact Noyon Telecom</Link>
            <Link to="/blog/">কেনার গাইড ও দামের ধারণা</Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
