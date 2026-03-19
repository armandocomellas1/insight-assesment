export type Category = 'size' | 'creamer';
export type Option = 'small' | 'medium' | 'large' | 'none' | 'dairy' | 'non-dairy';
export type Price = number;

export interface Pricer {
   /**
    * Invoked each time the user makes a selection.
    * No need to validate arguments, the caller validates the arguments before this function is invoked.
    * @returns the _total_ price of the coffee so far given all the selections made
    */
   (category: Category, option: Option): Price
}

const PRICES: Readonly<Record<Option, Price>> = Object.freeze({
  small: 1.00,
  medium: 1.50,
  large: 2.00,
  none: 0.00,
  dairy: 0.25,
  'non-dairy': 0.50,
});

type Selections = Readonly<Partial<Record<Category, Option>>>;

const computeTotal = (selections: Selections): Price =>
  (Object.values(selections) as Option[]).reduce(
    (total, option) => total + PRICES[option],
    0
  );

/**
 * A new pricer is created for each coffee being purchased.
 */
export const createPricer = (): Pricer => {
  let selections: Selections = Object.freeze({});

  return (category: Category, option: Option): Price => {
    selections = Object.freeze({ ...selections, [category]: option });
    return computeTotal(selections);
  };
};
