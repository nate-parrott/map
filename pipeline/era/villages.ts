// The towns that stood where the boroughs are now, each on its own few streets. What is known of each is its road, its
// church and roughly how many houses it had; the houses themselves are made up, one to a lot, with its strip of land behind.
import { ERA } from '../city.ts';
import type { Pt } from '../osm.ts';
import { EARTH_CIRCUMFERENCE, latToY, lonToX } from '../../src/shared/geo.ts';

type Street = {
  pts: Pt[]; name?: string; from?: number; to?: number;
  /** already drawn, as one of the country roads (since this year) */
  road?: boolean | number;
  /** metres from one house to the next along each side; none without it */
  every?: number;
  /** only houses on this side: 1 is the right hand going along */
  only?: 1 | -1;
};
type Raised = { what: 'dutchChurch' | 'octagon' | 'church' | 'meeting' | 'hall' | 'mill' | 'house'; at: Pt; /** which way its door looks, degrees from north */ front: number; from?: number; to?: number };
type Ground = { kind: 'cemetery' | 'park' | 'grass' | 'crop' | 'farm' | 'water' | 'wetland' | 'land'; pts: Pt[]; from?: number; to?: number };
export type Village = {
  id: string; from: number; to: number; streets: Street[]; raised?: Raised[]; ground?: Ground[];
  /** where houses stand closest: its church or crossing */
  heart?: Pt;
  /** how deep the lots go, metres */
  deep?: number;
  /** years it is baked close up */
  close?: number[];
};
const here = (d: { from?: number; to?: number }) => (d.from ?? 0) <= (ERA?.year ?? 9999) && (ERA?.year ?? 9999) < (d.to ?? 9999);

const ALL: Village[] = [
  { // One long street through the woods' edge: Steenraap at its north end, the Dorp by the church, Rustenburgh to the south
    id: 'flatbush', from: 1652, to: 1894, deep: 120, close: [1660, 1776, 1865],
    streets: [
      { road: true, every: 58, pts: [[-73.9608, 40.6610], [-73.9605, 40.6584], [-73.9601, 40.6565], [-73.9596, 40.6544], [-73.9593, 40.6529], [-73.9586, 40.6498], [-73.9581, 40.6476], [-73.9581, 40.6460], [-73.9579, 40.6442], [-73.9576, 40.6427], [-73.9560, 40.6410]] },
      { name: 'Church Lane', every: 90, pts: [[-73.9587, 40.6503], [-73.9603, 40.6502], [-73.9621, 40.6498], [-73.9635, 40.6493]] },
      { name: 'Road to New Lots', every: 95, from: 1670, pts: [[-73.9587, 40.6503], [-73.9550, 40.6505], [-73.9514, 40.6507]] },
    ],
    raised: [{ what: 'dutchChurch', at: [-73.9592, 40.65005], front: 80, from: 1698, to: 1793 }, { what: 'church', at: [-73.9592, 40.65005], front: 80, from: 1796 }, { what: 'hall', at: [-73.9576, 40.6490], front: 260, from: 1758, to: 1792 }],
    ground: [{ kind: 'cemetery', from: 1654, pts: [[-73.95895, 40.6502], [-73.9603, 40.65005], [-73.9601, 40.6494], [-73.9588, 40.64955]] }],
  },
  // ---- Kings County
  { // up the ferry road, a mile in from the water; the church stood in the middle of the road
    id: 'breuckelen', from: 1646, to: 1816, deep: 90, close: [1660, 1776],
    streets: [{ road: true, every: 48, pts: [[-73.9895, 40.6925], [-73.9873, 40.6915], [-73.9854, 40.6907], [-73.9835, 40.6900], [-73.9812, 40.6892]] }],
    raised: [{ what: 'dutchChurch', at: [-73.9866, 40.6915], front: 200, from: 1666, to: 1810 }],
  },
  {
    id: 'flatlands', from: 1636, to: 1896, deep: 110, close: [1660, 1776, 1865],
    streets: [
      { road: 1700, every: 48, name: 'King’s Highway', pts: [[-73.9327, 40.6291], [-73.9324, 40.6275], [-73.9326, 40.6264], [-73.9342, 40.6248], [-73.9352, 40.6241], [-73.9360, 40.6229], [-73.9375, 40.6222], [-73.9401, 40.6211]] },
      { every: 66, name: 'Road to the bay', pts: [[-73.9383, 40.6240], [-73.9370, 40.6228], [-73.9353, 40.6212], [-73.9329, 40.6190]] },
    ],
    raised: [{ what: 'octagon', at: [-73.9366, 40.6238], front: 160, from: 1663, to: 1794 }, { what: 'church', at: [-73.9366, 40.6238], front: 160, from: 1794 }],
    ground: [{ kind: 'cemetery', from: 1663, pts: [[-73.9370, 40.6245], [-73.9360, 40.6246], [-73.9357, 40.6241], [-73.9366, 40.6236]] }],
  },
  {
    id: 'new-utrecht', from: 1657, to: 1894, deep: 110, close: [1660, 1776, 1865],
    streets: [
      { road: 1700, every: 54, name: 'Main Road', pts: [[-74.0078, 40.6123], [-74.0060, 40.6113], [-74.0042, 40.6104], [-74.0027, 40.6096], [-74.0013, 40.6083], [-73.9992, 40.6071]] },
      { every: 80, from: 1700, name: 'Road to Flatbush', pts: [[-74.0013, 40.6083], [-74.0001, 40.6093], [-73.9975, 40.6119], [-73.9952, 40.6142]] },
    ],
    raised: [{ what: 'octagon', at: [-74.00587, 40.61079], front: 38, from: 1700, to: 1828 }, { what: 'church', at: [-73.9999, 40.6100], front: 130, from: 1829 }],
    ground: [{ kind: 'cemetery', from: 1654, pts: [[-74.0065, 40.6111], [-74.0053, 40.6106], [-74.0058, 40.6101], [-74.0069, 40.6107]] }, { kind: 'grass', from: 1700, pts: [[-74.0006, 40.6096], [-74.0001, 40.6101], [-73.9994, 40.6097], [-74.0000, 40.6091]] }],
  },
  { // the square: two streets crossing, a road all round it, and the farms fanning out from there
    id: 'gravesend', from: 1645, to: 1894, deep: 60, close: [1660, 1776, 1865],
    streets: [
      { every: 48, only: 1, name: 'Village Road', pts: [[-73.9751, 40.5966], [-73.9715, 40.5964], [-73.9720, 40.5938], [-73.9754, 40.5941], [-73.9751, 40.5966]] },
      { every: 70, name: 'Neck Road', pts: [[-73.9752, 40.5954], [-73.9736, 40.5953], [-73.9717, 40.5951]] },
      { name: 'Gravesend Road', pts: [[-73.9728, 40.6045], [-73.9732, 40.5966], [-73.9735, 40.5953], [-73.9738, 40.5940]] },
    ],
    raised: [{ what: 'dutchChurch', at: [-73.9728, 40.5959], front: 270, from: 1720, to: 1834 }, { what: 'church', at: [-73.9728, 40.5959], front: 270, from: 1834 }],
    ground: [{ kind: 'cemetery', from: 1650, pts: [[-73.9751, 40.5951], [-73.9741, 40.59505], [-73.9742, 40.5944], [-73.9752, 40.5945]] }],
  },
  {
    id: 'bushwick', from: 1660, to: 1870, deep: 90, close: [1660, 1776, 1865],
    streets: [
      { every: 46, name: 'Woodpoint Road', pts: [[-73.9398, 40.7196], [-73.9405, 40.7187], [-73.9418, 40.7170], [-73.9421, 40.7161], [-73.9422, 40.7149], [-73.9416, 40.7137], [-73.9400, 40.7112]] },
      { road: true, every: 80, from: 1700, name: 'Road to Newtown', pts: [[-73.9422, 40.7150], [-73.9399, 40.7158], [-73.9364, 40.7167]] },
    ],
    raised: [{ what: 'octagon', at: [-73.9413, 40.7164], front: 250, from: 1711, to: 1840 }, { what: 'church', at: [-73.9413, 40.7164], front: 250, from: 1840 }],
    ground: [{ kind: 'cemetery', from: 1711, pts: [[-73.9416, 40.7168], [-73.9405, 40.7168], [-73.9406, 40.7160], [-73.9417, 40.7160]] }],
  },
  // ---- Queens
  {
    id: 'flushing', from: 1645, to: 1898, deep: 90, close: [1776, 1865],
    streets: [
      { every: 52, name: 'Broadway', pts: [[-73.8344, 40.7627], [-73.8317, 40.7628], [-73.8299, 40.7636], [-73.8267, 40.7642], [-73.8246, 40.7645]] },
      { every: 60, name: 'Main Street', pts: [[-73.8321, 40.7629], [-73.8307, 40.7608], [-73.8295, 40.7582]] },
      { every: 60, from: 1800, name: 'Union Street', pts: [[-73.8281, 40.7640], [-73.8274, 40.7621], [-73.8263, 40.7599]] },
      { every: 60, from: 1800, name: 'Bowne Avenue', pts: [[-73.8259, 40.7643], [-73.8244, 40.7610]] },
    ],
    raised: [{ what: 'church', at: [-73.8307, 40.7600], front: 80, from: 1746 }],
  },
  {
    id: 'newtown', from: 1652, to: 1898, deep: 100, close: [1776, 1865],
    streets: [
      { every: 52, name: 'Main Street', pts: [[-73.8811, 40.7419], [-73.8787, 40.7401], [-73.8779, 40.7394], [-73.8772, 40.7381], [-73.8775, 40.7366]] },
      { road: true, every: 70, name: 'Road to Maspeth', pts: [[-73.8775, 40.7366], [-73.8811, 40.7356], [-73.8835, 40.7339]] },
      { every: 85, name: 'Road to Jamaica', from: 1660, pts: [[-73.8775, 40.7366], [-73.8761, 40.7354], [-73.8740, 40.7345]] },
    ],
    raised: [{ what: 'meeting', at: [-73.8767, 40.7363], front: 260, from: 1660, to: 1716 }, { what: 'church', at: [-73.8767, 40.7362], front: 260, from: 1716 }, { what: 'church', at: [-73.8783, 40.7390], front: 60, from: 1735 }],
  },
  {
    id: 'jamaica', from: 1656, to: 1898, deep: 110, close: [1776, 1865],
    streets: [
      { road: true, every: 50, name: 'King’s Highway', pts: [[-73.8069, 40.7018], [-73.8055, 40.7019], [-73.8023, 40.7027], [-73.7991, 40.7038], [-73.7974, 40.7045], [-73.7949, 40.7055], [-73.7931, 40.7062]] },
      { every: 80, from: 1700, name: 'Road to Flushing', pts: [[-73.8003, 40.7035], [-73.8017, 40.7058], [-73.8033, 40.7084]] },
      { every: 80, from: 1800, name: 'Union Avenue', pts: [[-73.7991, 40.7038], [-73.7974, 40.7014]] },
    ],
  },
  {
    id: 'astoria', from: 1839, to: 1870, deep: 60, close: [1865],
    streets: [
      { every: 40, name: 'Main Street', pts: [[-73.9335, 40.7720], [-73.9307, 40.7721], [-73.9289, 40.7722], [-73.9264, 40.7723], [-73.9228, 40.7714]] },
      { every: 46, name: 'Fulton Street', pts: [[-73.9366, 40.7739], [-73.9340, 40.7731], [-73.9306, 40.7721]] },
      { every: 60, name: 'Remsen Street', pts: [[-73.9318, 40.7742], [-73.9329, 40.7722]] },
      { every: 60, name: 'Perrot Avenue', pts: [[-73.9281, 40.7752], [-73.9290, 40.7733], [-73.9290, 40.7722]] },
    ],
    raised: [{ what: 'church', at: [-73.9294, 40.7729], front: 90 }],
  },
  {
    id: 'hunters-point', from: 1853, to: 1870, deep: 50,
    streets: [
      { every: 30, name: 'Vernon Avenue', pts: [[-73.9547, 40.7406], [-73.9542, 40.7417], [-73.9541, 40.7427], [-73.9525, 40.7475]] },
      { every: 34, name: 'Borden Avenue', pts: [[-73.9600, 40.7424], [-73.9574, 40.7417], [-73.9546, 40.7414], [-73.9521, 40.7409]] },
      { every: 40, name: 'Jackson Avenue', pts: [[-73.9542, 40.7417], [-73.9518, 40.7431], [-73.9486, 40.7446]] },
    ],
  },
  {
    id: 'ravenswood', from: 1814, to: 1870, deep: 90,
    streets: [{ every: 85, name: 'Vernon Avenue', pts: [[-73.9397, 40.7664], [-73.9411, 40.7642], [-73.9424, 40.7621], [-73.9440, 40.7596], [-73.9479, 40.7559]] }],
  },
  // ---- The Bronx, Westchester County until 1874 and 1895
  {
    id: 'westchester', from: 1654, to: 1895, deep: 90, close: [1776, 1865],
    streets: [
      { every: 54, name: 'Main Street', pts: [[-73.8488, 40.8430], [-73.8471, 40.8432], [-73.8441, 40.8420], [-73.8430, 40.8412], [-73.8420, 40.8407], [-73.8396, 40.8409]] },
      { every: 60, name: 'Road to the mill', pts: [[-73.8430, 40.8411], [-73.8446, 40.8385], [-73.8462, 40.8371]] },
    ],
    raised: [{ what: 'church', at: [-73.8451, 40.8382], front: 60, from: 1700 }],
    ground: [{ kind: 'cemetery', from: 1700, pts: [[-73.8452, 40.8379], [-73.8461, 40.8386], [-73.8469, 40.8380], [-73.8460, 40.8374]] }],
  },
  {
    id: 'kingsbridge', from: 1693, to: 1874, deep: 80,
    streets: [
      { every: 75, name: 'Post Road', pts: [[-73.9097, 40.8748], [-73.9078, 40.8763], [-73.9058, 40.8774], [-73.9036, 40.8806], [-73.9018, 40.8831]] },
      { every: 90, name: 'Road to Boston', pts: [[-73.9048, 40.8789], [-73.9035, 40.8784], [-73.9014, 40.8797]] },
    ],
  },
  {
    id: 'fordham', from: 1671, to: 1874, deep: 90,
    streets: [
      { every: 95, name: 'Kingsbridge Road', pts: [[-73.8974, 40.8675], [-73.8938, 40.8659], [-73.8941, 40.8627], [-73.8923, 40.8619], [-73.8908, 40.8614]] },
      { every: 60, from: 1841, name: 'Railroad Avenue', pts: [[-73.8908, 40.8614], [-73.8925, 40.8606], [-73.8944, 40.8581]] },
    ],
  },
  {
    id: 'eastchester', from: 1664, to: 1895, deep: 90,
    streets: [{ road: true, every: 75, name: 'Boston Post Road', pts: [[-73.8285, 40.8858], [-73.8272, 40.8880], [-73.8272, 40.8908], [-73.8262, 40.8925]] }],
    raised: [{ what: 'meeting', at: [-73.8256, 40.8929], front: 230, from: 1700, to: 1787 }, { what: 'church', at: [-73.8256, 40.8929], front: 230, from: 1787 }],
    ground: [{ kind: 'cemetery', from: 1704, pts: [[-73.8255, 40.8934], [-73.8244, 40.8932], [-73.8246, 40.8925], [-73.8255, 40.8926]] }],
  },
  {
    id: 'morrisania', from: 1848, to: 1874, deep: 50, close: [1865],
    streets: [
      { every: 34, name: 'Fordham Avenue', pts: [[-73.9088, 40.8240], [-73.9076, 40.8267], [-73.9062, 40.8302], [-73.9050, 40.8327], [-73.9035, 40.8350]] },
      { every: 44, name: 'Boston Road', pts: [[-73.9085, 40.8246], [-73.9056, 40.8267], [-73.9022, 40.8296], [-73.9009, 40.8307]] },
      { every: 40, name: 'Washington Avenue', pts: [[-73.9099, 40.8259], [-73.9075, 40.8302], [-73.9060, 40.8330]] },
      { every: 40, name: 'Seventh Street', pts: [[-73.9091, 40.8340], [-73.9059, 40.8331], [-73.9023, 40.8314]] },
    ],
  },
  {
    id: 'mott-haven', from: 1850, to: 1874, deep: 45,
    streets: [
      { every: 32, name: 'Third Avenue', pts: [[-73.9311, 40.8083], [-73.9293, 40.8096], [-73.9265, 40.8114], [-73.9247, 40.8124], [-73.9214, 40.8141]] },
      { every: 40, name: '138th Street', pts: [[-73.9314, 40.8136], [-73.9290, 40.8123], [-73.9270, 40.8109], [-73.9229, 40.8091]] },
      { every: 40, name: 'Alexander Avenue', pts: [[-73.9246, 40.8108], [-73.9275, 40.8068]] },
    ],
  },
  // ---- Staten Island
  {
    id: 'richmond', from: 1728, to: 1898, deep: 90, close: [1776, 1865],
    streets: [
      { road: true, every: 46, name: 'Richmond Road', pts: [[-74.1479, 40.5709], [-74.1470, 40.5719], [-74.1457, 40.5719], [-74.1420, 40.5723], [-74.1383, 40.5728]] },
      { every: 60, name: 'Centre Street', pts: [[-74.1479, 40.5709], [-74.1460, 40.5710], [-74.1440, 40.5713]] },
    ],
    raised: [{ what: 'church', at: [-74.1476, 40.5731], front: 190, from: 1712 }, { what: 'hall', at: [-74.1459, 40.5714], front: 170, from: 1729, to: 1837 }],
    ground: [{ kind: 'cemetery', from: 1712, pts: [[-74.1480, 40.5734], [-74.1468, 40.5736], [-74.1466, 40.5730], [-74.1473, 40.5728]] }],
  },
  {
    id: 'tompkinsville', from: 1815, to: 1898, deep: 45, close: [1865],
    streets: [
      { every: 32, name: 'Bay Street', pts: [[-74.0756, 40.6402], [-74.0765, 40.6378], [-74.0758, 40.6359], [-74.0751, 40.6337]] },
      { every: 36, name: 'Richmond Turnpike', pts: [[-74.0748, 40.6378], [-74.0774, 40.6379], [-74.0792, 40.6381], [-74.0817, 40.6367]] },
      { every: 38, name: 'Van Duzer Street', pts: [[-74.0778, 40.6376], [-74.0769, 40.6357], [-74.0762, 40.6342], [-74.0777, 40.6312]] },
    ],
  },
  {
    id: 'stapleton', from: 1836, to: 1898, deep: 45,
    streets: [
      { every: 32, name: 'Bay Street', pts: [[-74.0764, 40.6313], [-74.0766, 40.6291], [-74.0757, 40.6267], [-74.0746, 40.6248]] },
      { every: 36, name: 'Canal Street', pts: [[-74.0741, 40.6268], [-74.0756, 40.6267], [-74.0784, 40.6264], [-74.0802, 40.6244]] },
      { every: 40, name: 'Wright Street', pts: [[-74.0804, 40.6283], [-74.0779, 40.6269], [-74.0774, 40.6253]] },
    ],
  },
  {
    id: 'new-brighton', from: 1835, to: 1898, deep: 70,
    streets: [
      { every: 56, name: 'Richmond Terrace', pts: [[-74.0943, 40.6451], [-74.0900, 40.6462], [-74.0864, 40.6482], [-74.0837, 40.6480], [-74.0808, 40.6473], [-74.0783, 40.6462]] },
      { every: 46, name: 'Jersey Street', pts: [[-74.0892, 40.6470], [-74.0875, 40.6451], [-74.0865, 40.6432]] },
      { every: 60, name: 'Franklin Avenue', pts: [[-74.0929, 40.6455], [-74.0915, 40.6408]] },
    ],
  },
  // ---- Manhattan
  {
    id: 'haarlem', from: 1658, to: 1850, deep: 80, close: [1660, 1776],
    streets: [
      { every: 48, name: 'Church Lane', pts: [[-73.9312, 40.8018], [-73.9335, 40.8016], [-73.9353, 40.8003], [-73.9383, 40.8003]] },
      { every: 60, name: 'Harlem Road', pts: [[-73.9383, 40.8003], [-73.9408, 40.7990], [-73.9440, 40.7980]] },
    ],
    raised: [{ what: 'dutchChurch', at: [-73.9318, 40.8013], front: 10, from: 1686, to: 1788 }],
  },
  {
    id: 'greenwich', from: 1713, to: 1822, deep: 70, close: [1776],
    streets: [
      { every: 75, name: 'Greenwich Road', pts: [[-74.0075, 40.7327], [-74.0068, 40.7357], [-74.0065, 40.7380]] },
      { every: 90, name: 'Greenwich Lane', pts: [[-74.0053, 40.7394], [-74.0028, 40.7394], [-74.0015, 40.7372], [-73.9998, 40.7344]] },
    ],
  },
  {
    id: 'bowery-village', from: 1651, to: 1800, deep: 80, close: [1660, 1776],
    streets: [{ every: 62, name: 'Bowery Lane', pts: [[-73.9913, 40.7276], [-73.9907, 40.7299], [-73.9905, 40.7314]] }, { every: 70, name: 'Stuyvesant’s Lane', pts: [[-73.9900, 40.7291], [-73.9870, 40.7303]] }],
  },
  {
    id: 'bloomingdale', from: 1703, to: 1870, deep: 90,
    streets: [{ road: true, every: 110, pts: [[-73.9790, 40.7790], [-73.9735, 40.7910], [-73.9690, 40.8010]] }],
  },
  {
    id: 'yorkville', from: 1834, to: 1870, deep: 40,
    streets: [
      { every: 26, name: 'Third Avenue', pts: [[-73.9572, 40.7744], [-73.9525, 40.7808], [-73.9511, 40.7827]] },
      { every: 34, name: '86th Street', pts: [[-73.9587, 40.7808], [-73.9513, 40.7777], [-73.9471, 40.7759]] },
      { every: 40, name: '84th Street', pts: [[-73.9572, 40.7784], [-73.9500, 40.7753]] },
    ],
  },
  {
    id: 'manhattanville', from: 1806, to: 1870, deep: 45,
    streets: [
      { every: 34, name: 'Manhattan Street', pts: [[-73.9603, 40.8178], [-73.9584, 40.8158], [-73.9569, 40.8141], [-73.9551, 40.8120]] },
      { every: 40, name: 'Bloomingdale Road', pts: [[-73.9578, 40.8145], [-73.9566, 40.8158], [-73.9556, 40.8174]] },
      { every: 44, name: 'Lawrence Street', pts: [[-73.9578, 40.8163], [-73.9556, 40.8141], [-73.9541, 40.8123]] },
    ],
    raised: [{ what: 'church', at: [-73.9572, 40.8151], front: 135, from: 1826 }],
  },
  {
    id: 'carmansville', from: 1840, to: 1870, deep: 50,
    streets: [
      { every: 40, name: 'Tenth Avenue', pts: [[-73.9462, 40.8272], [-73.9440, 40.8302], [-73.9423, 40.8326]] },
      { every: 40, name: '152nd Street', pts: [[-73.9493, 40.8317], [-73.9456, 40.8302], [-73.9425, 40.8289]] },
    ],
  },
];
export const VILLAGE = ERA && ERA.year < 1900 ? ALL.filter(here).map((v) => ({ ...v, streets: v.streets.filter(here).map((s) => ({ ...s, road: s.road === true || Number(s.road || 9999) <= ERA!.year })), raised: (v.raised ?? []).filter(here), ground: (v.ground ?? []).filter(here) })) : [];

const spots = (vs: Village[]): Pt[] => vs.flatMap((v) => v.streets.flatMap((s) => s.pts.flatMap((a, i) => { const b = s.pts[i + 1]; if (!b) return [a]; const n = Math.ceil(Math.hypot((b[0] - a[0]) * 84400, (b[1] - a[1]) * 111000) / 40); return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n] as Pt); }))).map(([lon, lat]) => [lonToX(lon), latToY(lat)]);
const wide = spots(VILLAGE), close = spots(VILLAGE.filter((v) => v.close?.includes(ERA!.year))), M = 1 / (EARTH_CIRCUMFERENCE * Math.cos((40.72 * Math.PI) / 180));
/** Is this rectangle by a village: one baked close up (for z15 and on), or any (for z13 and z14)? */
export const byVillage = (x0: number, y0: number, x1: number, y1: number, up: boolean) => { const m = (up ? 70 : 150) * M; return (up ? close : wide).some(([x, y]) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m); };
