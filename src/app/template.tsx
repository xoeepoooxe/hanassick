/**
 * 화면(주소)이 바뀔 때마다 새로 그려지는 껍데기.
 * 새 화면이 부드럽게 나타나게 한다. 위치 이동은 각 화면의 stagger가 맡는다.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in flex flex-1 flex-col">{children}</div>;
}
