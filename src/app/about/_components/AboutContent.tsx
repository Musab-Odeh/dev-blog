"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Author } from "@/types/blog";
import { getInitials } from "@/lib/format";
import styles from "./AboutContent.module.css";

const AboutExtraDetails = dynamic(
  () => import("@/app/about/_components/AboutExtraDetails"),
  { ssr: false }
);

const AVATAR_CLASSES = [
  styles.avatar0,
  styles.avatar1,
  styles.avatar2,
  styles.avatar3,
];

type AboutContentProps = {
  authors: Author[];
  categoriesCount: number;
};

export function AboutContent({ authors, categoriesCount }: AboutContentProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  function handleToggle() {
    if (!showDetails && !hasOpened) {
      setHasOpened(true);
    }
    setShowDetails((prev) => !prev);
  }

  return (
    <div className={styles.card}>
      <p className={styles.intro}>
        devblog is a small blog where our team shares what we learn about CSS,
        React, TypeScript, testing and performance.
      </p>

      <h2 className={styles.sectionTitle}>The team</h2>

      <div className={styles.teamGrid}>
        {authors.map((member, idx) => (
          <div key={member.id} className={styles.member}>
            <span
              className={`${styles.avatar} ${
                AVATAR_CLASSES[idx % AVATAR_CLASSES.length]
              }`}
            >
              {getInitials(member.name)}
            </span>
            <span className={styles.memberName}>{member.name}</span>
          </div>
        ))}
      </div>

      {hasOpened && (
        <div className={showDetails ? styles.detailsSlot : styles.hidden}>
          <AboutExtraDetails
            authors={authors}
            categoriesCount={categoriesCount}
          />
        </div>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          onClick={handleToggle}
          className={`${styles.toggleBtn} ${
            showDetails ? styles.closeBtn : styles.openBtn
          }`}
        >
          <span aria-hidden="true">{showDetails ? "▴" : "▾"}</span>
          <span>{showDetails ? "Hide details" : "View more details"}</span>
        </button>
      </div>
    </div>
  );
}