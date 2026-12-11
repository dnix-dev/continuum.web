import { Fragment } from "react";

/** Names in bold, joined as a sentence: "A, B and C". */
export function BoldNames({ names }: { names: string[] }) {
  return names.map((name, index) => (
    <Fragment key={`${index}-${name}`}>
      {index > 0 && (index === names.length - 1 ? " and " : ", ")}
      <b className="font-semibold text-primary">{name}</b>
    </Fragment>
  ));
}
