import Link from "next/link";
import { events, today } from "@/data/office";
import Calendar from "./Calendar";
import styles from "../profil/profile.module.css";
import "./agenda.css";
export const metadata = { title: "Agenda sekolah" };
export default async function Page() {
  return (
    <section className={"wrap " + styles.page}>
      <div className={styles.intro}>
        <Link href="/">← Beranda</Link>
        <h1>Agenda sekolah</h1>
      </div>
      <Calendar items={await events()} today={today()} />
    </section>
  );
}
