import type { CubeState, FaceId, GridSize } from '../logic/types'
import { FaceGrid } from './FaceGrid'

interface Props {
  cube: CubeState
  size: GridSize
  mode: 'view' | 'edit' | 'compare'
  compareTarget?: CubeState
  hidden?: boolean
  onCellClick?: (face: FaceId, index: number) => void
  hiddenIndices?: Partial<Record<FaceId, boolean[]>>
}

/**
 * 2D Unfolded Cross layout (nhìn từ góc người dùng):
 *           [5 Trên]
 * [2 Trái] [1 Trước] [3 Phải] [6 Sau]
 *           [4 Dưới]
 */
export function CubeNet({ cube, size, mode, compareTarget, hidden, hiddenIndices, onCellClick }: Props) {
  const cellSize = size <= 3 ? 38 : size <= 4 ? 32 : size <= 5 ? 26 : size <= 6 ? 22 : size <= 8 ? 18 : 14

  const renderFace = (faceId: FaceId) => (
    <FaceGrid
      faceId={faceId}
      grid={cube[faceId]}
      size={size}
      mode={mode}
      compareTarget={compareTarget?.[faceId]}
      hidden={hidden}
      hiddenIndices={hiddenIndices?.[faceId]}
      cellSize={cellSize}
      onCellClick={onCellClick ? (index) => onCellClick(faceId, index) : undefined}
    />
  )

  return (
    <div className="w-full overflow-auto pb-2" style={size >= 9 ? { maxHeight: '70vh' } : undefined}>
      <div className="inline-grid gap-3 p-3 rounded-2xl bg-slate-900/70 border border-slate-800" style={{ gridTemplateColumns: 'repeat(4, auto)', gridTemplateRows: 'repeat(3, auto)' }}>
        <div style={{ gridColumn: '2', gridRow: '1' }}>{renderFace(5)}</div>
        <div style={{ gridColumn: '1', gridRow: '2' }}>{renderFace(2)}</div>
        <div style={{ gridColumn: '2', gridRow: '2' }}>{renderFace(1)}</div>
        <div style={{ gridColumn: '3', gridRow: '2' }}>{renderFace(3)}</div>
        <div style={{ gridColumn: '4', gridRow: '2' }}>{renderFace(6)}</div>
        <div style={{ gridColumn: '2', gridRow: '3' }}>{renderFace(4)}</div>
      </div>
      <p className="mt-2 text-[11px] text-slate-500">
        Bố cục khai triển 2D: Trên(5) / Trái(2)-Trước(1)-Phải(3)-Sau(6) / Dưới(4). Mỗi mặt {size}x{size} = {size * size} ô.
      </p>
    </div>
  )
}
