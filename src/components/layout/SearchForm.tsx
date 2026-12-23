// src/components/layout/SearchForm.tsx
import { AwsSearchIcon } from "./Icons";

// Same markup as the AWS plugin search box, so the copied CSS applies
export default function SearchForm({ id }: { id: string }) {
  return (
    <div className="aws-container" data-buttons-order="3">
      <form className="aws-search-form" action="/" method="get" role="search">
        <div className="aws-wrapper">
          <label className="aws-search-label" htmlFor={id}>Search here...</label>
          <input type="search" name="s" id={id} className="aws-search-field" placeholder="Search here..." autoComplete="off" />
          <input type="hidden" name="post_type" value="product" />
        </div>
        <button type="submit" className="aws-search-btn aws-form-btn" aria-label="Search">
          <span className="aws-search-btn_icon"><AwsSearchIcon /></span>
        </button>
      </form>
    </div>
  );
}
