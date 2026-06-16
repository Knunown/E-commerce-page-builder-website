
import TextField from "./TextField";
import NumberField from "./NumberField";
import ColorField from "./ColorField";
import SelectField from "./SelectField";
import UnitField from "./UnitField";
import UnitInput from "./UnitInput";
import RichTextField from "./RichTextField";
import SlidesField from "./SlidesField";
import ProductSelectionField from "./ProductSelectionField";

export const fieldRenderers = {
  text: TextField,
  number: NumberField,
  color: ColorField,
  select: SelectField,
  unit: UnitField,
  richText: RichTextField,
  slides: SlidesField,
  productSelection: ProductSelectionField
};

export {
  TextField,
  NumberField,
  ColorField,
  SelectField,
  UnitField,
  UnitInput,
  RichTextField,
  SlidesField,
  ProductSelectionField
};
