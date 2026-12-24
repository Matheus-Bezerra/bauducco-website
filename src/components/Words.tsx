import { Fragment } from "react";

export function Words({ text, className }: { text: string; className: string }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={`${word}-${index}`}>
      {index > 0 && " "}
      <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em]">
        <span className={`inline-block ${className}`}>{word}</span>
      </span>
    </Fragment>
  ));
}
