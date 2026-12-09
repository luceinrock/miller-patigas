import { describe, expect, it } from 'vitest'
import {
  DEFAULT_WORKBENCH_SECTION_ORDER,
  isDefaultWorkbenchSectionOrder,
  moveWorkbenchSection,
  parseWorkbenchSectionOrder,
  workbenchInsertIndexForPointer,
} from '../../src/domain/workbench/section-order'

describe('workbench section order', () => {
  it('moves a section before another', () => {
    const next = moveWorkbenchSection(
      DEFAULT_WORKBENCH_SECTION_ORDER,
      'palette',
      'matrix',
    )
    expect(next).toEqual(['palette', 'matrix', 'hue'])
  })

  it('inserts before hovered section using pointer Y', () => {
    const idx = workbenchInsertIndexForPointer(
      DEFAULT_WORKBENCH_SECTION_ORDER,
      'palette',
      'matrix',
      100,
      200,
    )
    expect(idx).toBe(0)
  })

  it('detects default section order', () => {
    expect(isDefaultWorkbenchSectionOrder(DEFAULT_WORKBENCH_SECTION_ORDER)).toBe(
      true,
    )
    expect(
      isDefaultWorkbenchSectionOrder(['palette', 'matrix', 'hue']),
    ).toBe(false)
  })

  it('rejects invalid stored order', () => {
    expect(parseWorkbenchSectionOrder('["matrix","matrix","hue"]')).toEqual([
      ...DEFAULT_WORKBENCH_SECTION_ORDER,
    ])
    expect(parseWorkbenchSectionOrder('not-json')).toEqual([
      ...DEFAULT_WORKBENCH_SECTION_ORDER,
    ])
  })
})