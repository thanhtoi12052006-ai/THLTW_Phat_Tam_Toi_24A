import Link from "next/link";

export default function HomePage() {
  return (
    <main className="store-home">
      <h1>THLTW Toi Tam Phat</h1>
      <p>Chao mung den voi trang quan ly va mua san pham.</p>
      <Link className="primary-button" href="/admin">
        Mo trang Admin
      </Link>
    </main>
  );
}
