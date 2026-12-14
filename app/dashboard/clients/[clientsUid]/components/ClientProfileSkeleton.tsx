import styles from "./ClientFile.module.css";

export function ClientProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading client file">
      <div className={styles.skeletonHeader}>
        <div className={styles.skeletonTitle}><span /><span /><span /></div>
        <div className={styles.skeletonActions}><span /><span /><span /></div>
      </div>
      <div className={styles.skeletonLayout}>
        <aside className={styles.skeletonIndex}>{Array.from({ length: 6 }).map((_, index) => <span key={index} />)}</aside>
        <div className={styles.skeletonRecord}>
          <div className={styles.skeletonFinance}><span /><span /><span /></div>
          <span /><span /><span /><span /><span />
        </div>
      </div>
    </div>
  );
}
