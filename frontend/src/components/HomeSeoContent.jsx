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
          Noyon Telecom (নয়ন টেলিকম / Nayon Telecom) sells both wholesale (পাইকারি) and retail
          (খুচরা): individual customers can buy a single display or part, and repair shops, service
          centres and dealers get wholesale rates. Spare parts for popular Apple, Samsung, Xiaomi,
          Oppo, Vivo, Realme, Tecno and Infinix models, from our shop at Gulistan Shopping Complex,
          Dhaka. Find the exact part by brand, phone model or part type and order online, or
          request a wholesale quote directly from the product page.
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
            <Link to="/brand/itel/charging-logic">Itel charging logic</Link>
            <Link to="/category/camera">Mobile cameras</Link>
            <Link to="/category/sim-tray">SIM trays</Link>
            <Link to="/category/speaker">Speakers</Link>
            <Link to="/category/frame">Middle frames</Link>
            <Link to="/category/flex">Flex cables</Link>
            <Link to="/category/logic-board">Logic boards</Link>
            <Link to="/category/accessories">Mobile accessories</Link>
          </nav>
        </div>

        <div>
          <h3>Parts for leading phone brands</h3>
          <p>Use a brand page to reach its available models and every compatible part faster.</p>
          <nav aria-label="Popular mobile phone brands">
            <Link to="/brand/apple">iPhone mobile parts price in Bangladesh</Link>
            <Link to="/brand/samsung">Samsung mobile parts price in Bangladesh</Link>
            <Link to="/brand/xiaomi">Xiaomi mobile parts price in Bangladesh</Link>
            <Link to="/brand/oppo">Oppo mobile parts price in Bangladesh</Link>
            <Link to="/brand/vivo">Vivo mobile parts price in Bangladesh</Link>
            <Link to="/brand/realme">Realme mobile parts price in Bangladesh</Link>
            <Link to="/brand/infinix">Infinix mobile parts price in Bangladesh</Link>
            <Link to="/brand/honor">Honor mobile parts price in Bangladesh</Link>
            <Link to="/brand/tecno">Tecno mobile parts price in Bangladesh</Link>
            <Link to="/brand/motorola">Motorola mobile parts price in Bangladesh</Link>
            <Link to="/brand/oneplus">OnePlus mobile parts price in Bangladesh</Link>
            <Link to="/brand/huawei">Huawei mobile parts price in Bangladesh</Link>
            <Link to="/brand/nokia">Nokia mobile parts price in Bangladesh</Link>
            <Link to="/brand/itel">itel mobile parts price in Bangladesh</Link>
            <Link to="/brand/google-pixel">Google Pixel mobile parts price in Bangladesh</Link>
            <Link to="/brand/nothing">Nothing mobile parts price in Bangladesh</Link>
            <Link to="/brand/htc">HTC mobile parts price in Bangladesh</Link>
            <Link to="/brand/sony">Sony mobile parts price in Bangladesh</Link>
            <Link to="/brand/asus">Asus mobile parts price in Bangladesh</Link>
            <Link to="/brand/blackberry">BlackBerry mobile parts price in Bangladesh</Link>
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
            <Link to="/blog/bangladeshe-mobile-display-parts-kothay-kinben/">বাংলাদেশে মোবাইল ডিসপ্লে ও পার্টস কোথায় কিনবেন — পাইকারি ও খুচরা গাইড</Link>
            <Link to="/blog/mobile-spare-parts-dam-list-bangladesh/">বাংলাদেশে মোবাইল স্পেয়ার পার্টসের দাম তালিকা — ২০২৬</Link>
            <Link to="/blog/display-lagate-koto-khoroch-fitting-guide/">ডিসপ্লে লাগাতে কত খরচ — পার্টসের দাম আর ফিটিং খরচ আলাদা</Link>
            <Link to="/blog/">Buying guides</Link>
            <Link to="/blog/original-vs-copy-display-chenar-upay/">Original vs copy display guide</Link>
            <Link to="/blog/delivery-warranty-return-guide/">Delivery &amp; warranty guide</Link>
            <Link to="/blog/gulistan-theke-paikari-mobile-parts-kena-delivery-guide/">Wholesale &amp; retail guide (Gulistan)</Link>
            <Link to="/blog/iphone-samsung-display-dam-guide/">iPhone &amp; Samsung display prices</Link>
          </nav>
        </div>
      </div>


      <div className="home-seo-popular">
        <h3>Retail vs wholesale — which price applies?</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="home-seo-table">
            <thead>
              <tr><th scope="col" aria-label="Comparison" /><th scope="col">Retail (খুচরা)</th><th scope="col">Wholesale (পাইকারি)</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Who</th><td>Individual customers</td><td>Repair shops, service centres and dealers</td></tr>
              <tr><th scope="row">Quantity</th><td>From 1 piece on most parts</td><td>Bulk quantities</td></tr>
              <tr><th scope="row">Price</th><td>The price shown on the product page</td><td>Wholesale/bulk rate via dealer account, quote request or WhatsApp</td></tr>
              <tr><th scope="row">Order</th><td>Order online, cash on delivery available</td><td>Send your parts list for one combined quotation</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="home-seo-popular">
        <h3>Popular display prices in Bangladesh</h3>
        <nav aria-label="Popular mobile display prices">
          <Link to="/product/infinix-hot-60-pro-plus-display">Infinix Hot 60 Pro Plus Display Price in Bangladesh</Link>
          <Link to="/product/motorola-moto-g85-display">Motorola Moto G85 Display Price in Bangladesh</Link>
          <Link to="/product/tecno-spark-40-pro-display">Tecno Spark 40 Pro Display Price in Bangladesh</Link>
          <Link to="/product/infinix-hot-60-pro-display">Infinix Hot 60 Pro Display Price in Bangladesh</Link>
          <Link to="/product/oneplus-10-pro-display">OnePlus 10 Pro Display Price in Bangladesh</Link>
          <Link to="/product/infinix-hot-50-pro-plus-display">Infinix Hot 50 Pro Plus Display Price in Bangladesh</Link>
          <Link to="/product/xiaomi-redmi-13c-display">Xiaomi Redmi 13C Display Price in Bangladesh</Link>
          <Link to="/product/infinix-smart-9-display">Infinix Smart 9 Display Price in Bangladesh</Link>
          <Link to="/product/tecno-camon-40-display">Tecno Camon 40 Display Price in Bangladesh</Link>
          <Link to="/product/infinix-hot-50-pro-4g-display">Infinix Hot 50 Pro 4G Display Price in Bangladesh</Link>
          <Link to="/product/infinix-smart-8-display">Infinix Smart 8 Display Price in Bangladesh</Link>
          <Link to="/product/tecno-camon-40-pro-4g-display">Tecno Camon 40 Pro 4G Display Price in Bangladesh</Link>
          <Link to="/product/infinix-smart-10-display">Infinix Smart 10 Display Price in Bangladesh</Link>
          <Link to="/product/realme-c75-display">Realme C75 Display Price in Bangladesh</Link>
          <Link to="/product/oppo-reno-8t-4g-display">Oppo Reno 8T 4G Display Price in Bangladesh</Link>
          <Link to="/product/itel-s25-display">Itel S25 Display Price in Bangladesh</Link>
          <Link to="/product/realme-c61-display">Realme C61 Display Price in Bangladesh</Link>
          <Link to="/product/honor-x6c-display">Honor X6c Display Price in Bangladesh</Link>
          <Link to="/product/google-pixel-6-pro-display">Google Pixel 6 Pro Display Price in Bangladesh</Link>
          <Link to="/product/oppo-a3x-4g-display">Oppo A3x 4G Display Price in Bangladesh</Link>
          <Link to="/product/xiaomi-poco-x3-pro-display">Xiaomi Poco X3 Pro Display Price in Bangladesh</Link>
          <Link to="/product/honor-x9c-display">Honor X9c Display Price in Bangladesh</Link>
          <Link to="/product/infinix-zero-ultra-display">Infinix Zero Ultra Display Price in Bangladesh</Link>
        </nav>
      </div>
    </section>
  );
}
