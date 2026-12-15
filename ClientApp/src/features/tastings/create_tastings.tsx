import { Link } from "react-router";
import { useCreateTasting } from "./useCreateTasting";
import "../../css/styles.css";
import "../../css/tastings.css";
import coffeeCupsBeansImage from "../../assets/row_of_coffee_cups_with_beans.jpg";

export function CreateTastingPage() {
  const {
    availableBeans,
    beansLoading,
    beansError,
    amountOfBeans,
    beanIds,
    saving,
    feedback,
    changeAmountOfBeans,
    changeBean,
    submit,
  } = useCreateTasting();

    return (
        <div>
            <h1>Create a tasting</h1>
            <p className="text">
                Welcome, we are excited for you to create a tasting.
                Please fill in the details below to create your tasting.
            </p>

            <img
                className="row_of_coffee_cups"
                src={coffeeCupsBeansImage}
                alt="Row of coffee cups with coffee beans"
            />

            <form onSubmit={(event) => void submit(event)}>
                <div>
                    <label htmlFor="tastingTime">Datum en Tijd:</label>
                    <input
                        type="datetime-local"
                        id="tastingTime"
                        name="tastingTime"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="capacity">Capaciteit van de ruimte:</label>
                    <input
                        type="number"
                        id="capacity"
                        name="capacity"
                        min="1"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="amountOfBeans">Aantal bonen:</label>
                    <input
                        type="number"
                        id="amountOfBeans"
                        name="amountOfBeans"
                        min="1"
                        value={amountOfBeans}
                        onChange={changeAmountOfBeans}
                        required
                    />
                </div>

                {beansLoading && <p>Loading beans...</p>}
                {beansError && <p role="alert">{beansError}</p>}
                {!beansLoading && !beansError && availableBeans.length === 0 && (
                    <p role="alert">No beans are available for the lineup.</p>
                )}
                {!beansLoading &&
                    !beansError &&
                    availableBeans.length > 0 &&
                    beanIds.map((beanId, index) => (
                        <div key={index}>
                            <label htmlFor={`bean-${index}`}>
                                Bean for lineup position {index + 1}:
                            </label>
                            <select
                                id={`bean-${index}`}
                                value={beanId}
                                onChange={(event) =>
                                    changeBean(index, event.currentTarget.value)
                                }
                                required
                            >
                                <option value="">Select a bean</option>
                                {availableBeans.map((bean) => (
                                    <option key={bean.id} value={bean.id}>
                                        {bean.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    ))}

                <button
                    type="submit"
                    disabled={
                        saving ||
                        beansLoading ||
                        Boolean(beansError) ||
                        !availableBeans.length
                    }
                >
                    {saving ? "Creating tasting..." : "Create tasting"}
                </button>
            </form>

            {feedback && (
                <p role={feedback.type === "error" ? "alert" : "status"}>
                    {feedback.message}{" "}
                    {feedback.tastingId && (
                        <Link to={`/tastings/${feedback.tastingId}`}>
                            View tasting
                        </Link>
                    )}
                </p>
            )}
        </div>
    );
}
