export const ELLIPSIS = '…'

const range = (start, end) => Array.from({ length: end - start + 1 }, (_, index) => start + index)

/**
 * Page numbers to show, with ellipses for long ranges. Always the same number of slots
 * (7 with siblings = 1), so the pagination bar doesn't change width while clicking.
 * getPageRange(1, 10)  -> [1, 2, 3, 4, 5, '…', 10]
 * getPageRange(5, 10)  -> [1, '…', 4, 5, 6, '…', 10]
 * getPageRange(10, 10) -> [1, '…', 6, 7, 8, 9, 10]
 */
export function getPageRange(currentPage, pageCount, siblings = 1) {
  const totalSlots = siblings * 2 + 5 // first, last, current, 2 ellipses, siblings on both sides
  if (pageCount <= totalSlots) return range(1, pageCount)

  const leftSibling = Math.max(currentPage - siblings, 1)
  const rightSibling = Math.min(currentPage + siblings, pageCount)
  // Only show an ellipsis when it hides at least 2 pages; otherwise show the number itself.
  const showLeftEllipsis = leftSibling > 3
  const showRightEllipsis = rightSibling < pageCount - 2
  const edgeCount = siblings * 2 + 3 // numbers shown next to a single ellipsis

  if (!showLeftEllipsis) return [...range(1, edgeCount), ELLIPSIS, pageCount]
  if (!showRightEllipsis) return [1, ELLIPSIS, ...range(pageCount - edgeCount + 1, pageCount)]
  return [1, ELLIPSIS, ...range(leftSibling, rightSibling), ELLIPSIS, pageCount]
}
