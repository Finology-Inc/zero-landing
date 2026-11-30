import Link from "next/link";
import { Bean } from "./Bean";

export type LegalBlock =
  | string
  | { list: string[] }
  | { table: { head: string[]; rows: string[][] } };

export type LegalSection = { title: string; body: LegalBlock[] };

/** 개인정보처리방침과 이용약관이 함께 쓰는 문서 틀. */
export function Legal({
  title,
  effective,
  summary,
  intro,
  sections,
}: {
  title: string;
  effective: string;
  summary?: string[];
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <main className="legal">
      <Link href="/" className="logo">
        <Bean className="logo-bean" />
        제로
      </Link>
      <h1>{title}</h1>
      <p className="legal-date">시행일: {effective}</p>

      {summary && (
        <div className="legal-summary">
          <h2>핵심 요약</h2>
          <ul>
            {summary.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      <p>{intro}</p>

      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.body.map((block, i) => {
            if (typeof block === "string") return <p key={i}>{block}</p>;
            if ("list" in block) {
              return (
                <ul key={i}>
                  {block.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              );
            }
            return (
              <div className="legal-table" key={i}>
                <table>
                  <thead>
                    <tr>
                      {block.table.head.map((h) => (
                        <th key={h} scope="col">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.table.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, j) => (
                          <td key={j}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </section>
      ))}

      <p className="legal-back">
        <Link href="/">제로 처음으로 돌아가기</Link>
      </p>
    </main>
  );
}
