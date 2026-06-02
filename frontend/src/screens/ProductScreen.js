import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { detailsProduct, saveProductReview } from '../actions/productActions';
import Rating from '../components/Rating';
import { PRODUCT_REVIEW_SAVE_RESET } from '../constants/productConstants';

function ProductScreen(props) {
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hourlyWage] = useState(() => parseFloat(localStorage.getItem('hourlyWage')) || null);
  const [showImpulseModal, setShowImpulseModal] = useState(false);
  const [pendingQty, setPendingQty] = useState(1);
  const userSignin = useSelector((state) => state.userSignin);
  const { userInfo } = userSignin;
  const productDetails = useSelector((state) => state.productDetails);
  const { product, loading, error } = productDetails;
  const productReviewSave = useSelector((state) => state.productReviewSave);
  const { success: productSaveSuccess } = productReviewSave;
  const dispatch = useDispatch();

  useEffect(() => {
    if (product && product._id) {
      let recent = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      recent = recent.filter((x) => x._id !== product._id);
      recent.unshift({ _id: product._id, name: product.name, image: product.image, price: product.price });
      if (recent.length > 5) recent.pop();
      localStorage.setItem('recentlyViewed', JSON.stringify(recent));
    }
  }, [product]);

  const [inWishlist, setInWishlist] = useState(false);
  useEffect(() => {
    const wl = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setInWishlist(wl.some(x => x._id === props.match.params.id));
  }, [props.match.params.id]);

  const toggleWishlist = () => {
    if(!product) return;
    let wl = JSON.parse(localStorage.getItem('wishlist') || '[]');
    if (inWishlist) {
      wl = wl.filter(x => x._id !== product._id);
    } else {
      wl.unshift({ _id: product._id, name: product.name, image: product.image, price: product.price });
    }
    localStorage.setItem('wishlist', JSON.stringify(wl));
    setInWishlist(!inWishlist);
  };

  useEffect(() => {
    if (productSaveSuccess) {
      alert('Review submitted successfully.');
      setRating(0);
      setComment('');
      dispatch({ type: PRODUCT_REVIEW_SAVE_RESET });
    }
    dispatch(detailsProduct(props.match.params.id));
    return () => {
      //
    };
  }, [productSaveSuccess]);
  const submitHandler = (e) => {
    e.preventDefault();
    // dispatch actions
    dispatch(
      saveProductReview(props.match.params.id, {
        name: userInfo.name,
        rating: rating,
        comment: comment,
      })
    );
  };
  const handleAddToCart = () => {
    // Anti-impulse: if product price > $60 and not already thought about
    const thinkingCart = JSON.parse(localStorage.getItem('thinkingCart') || '[]');
    const alreadyThinking = thinkingCart.some(x => x._id === product._id);
    if (product.price > 60 && !alreadyThinking) {
      setPendingQty(qty);
      setShowImpulseModal(true);
    } else {
      props.history.push('/cart/' + props.match.params.id + '?qty=' + qty);
    }
  };

  const addToThinkingCart = () => {
    const thinkingCart = JSON.parse(localStorage.getItem('thinkingCart') || '[]');
    const existing = thinkingCart.find(x => x._id === product._id);
    if (!existing) {
      thinkingCart.push({
        _id: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        qty: pendingQty,
        addedAt: Date.now(),
        cooldownMins: 10,
      });
      localStorage.setItem('thinkingCart', JSON.stringify(thinkingCart));
    }
    setShowImpulseModal(false);
  };

  const addDirectlyAnyway = () => {
    setShowImpulseModal(false);
    props.history.push('/cart/' + props.match.params.id + '?qty=' + pendingQty);
  };

  return (
    <div>
      <div className="back-to-result">
        <Link to="/">Back to result</Link>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div>{error} </div>
      ) : (
        <>
          <div className="details">
            <div className="details-image">
              <img src={product.image} alt="product"></img>
            </div>
            <div className="details-info">
              <ul>
                <li>
                  <h4>{product.name}</h4>
                </li>
                <li>
                  <a href="#reviews">
                    <Rating
                      value={product.rating}
                      text={product.numReviews + ' reviews'}
                    />
                  </a>
                </li>
                <li>
                  Price: <b>${product.price}</b>
                  {hourlyWage && (
                    <span className="hours-of-work-detail">
                      &nbsp;({(product.price / hourlyWage).toFixed(1)} hrs of your work)
                    </span>
                  )}
                </li>
                <li>
                  Description:
                  <div>{product.description}</div>
                </li>
              </ul>
            </div>
            <div className="details-action">
              <ul>
                <li>Price: {product.price}</li>
                <li>
                  Status:{' '}
                  {product.countInStock > 0 ? 'In Stock' : 'Unavailable.'}
                </li>
                <li>
                  Qty:{' '}
                  <select
                    value={qty}
                    onChange={(e) => {
                      setQty(e.target.value);
                    }}
                  >
                    {[...Array(product.countInStock).keys()].map((x) => (
                      <option key={x + 1} value={x + 1}>
                        {x + 1}
                      </option>
                    ))}
                  </select>
                </li>
                <li>
                  {product.countInStock > 0 && (
                    <button
                      onClick={handleAddToCart}
                      className="button primary"
                    >
                      Add to Cart
                    </button>
                  )}
                </li>
                <li>
                  <button onClick={toggleWishlist} className="button secondary full-width" style={{marginTop: '10px'}}>
                    {inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  </button>
                </li>
              </ul>
            </div>
          </div>
          <div className="content-margined">
            <h2>Reviews</h2>
            {!product.reviews.length && <div>There is no review</div>}
            <ul className="review" id="reviews">
              {product.reviews.map((review) => (
                <li key={review._id}>
                  <div>{review.name}</div>
                  <div>
                    <Rating value={review.rating}></Rating>
                  </div>
                  <div>{review.createdAt.substring(0, 10)}</div>
                  <div>{review.comment}</div>
                </li>
              ))}
              <li>
                <h3>Write a customer review</h3>
                {userInfo ? (
                  <form onSubmit={submitHandler}>
                    <ul className="form-container">
                      <li>
                        <label htmlFor="rating">Rating</label>
                        <select
                          name="rating"
                          id="rating"
                          value={rating}
                          onChange={(e) => setRating(e.target.value)}
                        >
                          <option value="1">1- Poor</option>
                          <option value="2">2- Fair</option>
                          <option value="3">3- Good</option>
                          <option value="4">4- Very Good</option>
                          <option value="5">5- Excelent</option>
                        </select>
                      </li>
                      <li>
                        <label htmlFor="comment">Comment</label>
                        <textarea
                          name="comment"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                        ></textarea>
                      </li>
                      <li>
                        <button type="submit" className="button primary">
                          Submit
                        </button>
                      </li>
                    </ul>
                  </form>
                ) : (
                  <div>
                    Please <Link to="/signin">Sign-in</Link> to write a review.
                  </div>
                )}
              </li>
            </ul>
          </div>
        </>
      )}
    </div>

      {showImpulseModal && (
        <div className="modal-overlay">
          <div className="modal-box impulse-modal">
            <div className="impulse-icon">🛑</div>
            <h3>Hold on — this is above $60</h3>
            <p className="impulse-price">${product.price}{hourlyWage && <span> = {(product.price / hourlyWage).toFixed(1)} hrs of work</span>}</p>
            <p>Do you really need <b>{product.name}</b> right now, or are you impulse buying?</p>
            <p className="impulse-hint">Move it to your <b>💭 Thinking Cart</b> and come back in 10 minutes. If you still want it, it'll be there.</p>
            <div className="modal-actions">
              <button className="button primary" onClick={addToThinkingCart}>💭 Add to Thinking Cart</button>
              <button className="button secondary" onClick={addDirectlyAnyway}>I definitely want it — add to cart</button>
            </div>
          </div>
        </div>
      )}
  );
}
export default ProductScreen;
